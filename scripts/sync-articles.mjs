import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const ROOT_DIR = path.resolve(__dirname, '../../');
const SOURCE_DIR = path.join(ROOT_DIR, 'content/02_地域課題と議論_Issues_Debates');
const MOBILE_DIR = path.join(ROOT_DIR, 'mobile');
const ISSUES_JSON_PATH = path.join(MOBILE_DIR, 'src/data/issues_data.json');
const PUBLIC_IMAGES_DIR = path.join(MOBILE_DIR, 'public/images');

// Ensure public images directory exists
if (!fs.existsSync(PUBLIC_IMAGES_DIR)) {
  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });
}

// Simple Frontmatter parser
function parseFrontmatter(fileContent) {
  const match = fileContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: fileContent.trim(), rawYaml: '' };
  }

  const yamlStr = match[1];
  const markdownContent = match[2].trim();
  const lines = match[1].split('\n');
  const data = {};
  let currentKey = null;

  lines.forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('- ') && currentKey) {
      if (!Array.isArray(data[currentKey])) {
        data[currentKey] = [];
      }
      let val = trimmedLine.slice(2).trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      else if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      data[currentKey].push(val);
      return;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx !== -1) {
      const key = line.slice(0, colonIdx).trim();
      currentKey = key;
      let value = line.slice(colonIdx + 1).trim();
      
      if (value) {
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
        
        if (value.startsWith('[') && value.endsWith(']')) {
          value = value.slice(1, -1).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(s => s);
        }
        data[key] = value;
      } else {
        data[key] = [];
      }
    }
  });

  return { data, content: markdownContent, rawYaml: yamlStr };
}

// Write ID back to Markdown file
function writeIdToMarkdown(filePath, rawContent, rawYaml, newId) {
  // If id already exists, do nothing
  if (rawYaml.match(/^id:/m)) return;
  
  // Replace the closing of frontmatter with the new id line
  const newYaml = rawYaml + `\nid: "${newId}"`;
  const newContent = rawContent.replace(/^---\r?\n[\s\S]*?\r?\n---/, `---\n${newYaml}\n---`);
  
  fs.writeFileSync(filePath, newContent, 'utf-8');
  console.log(`Assigned new ID ${newId} to ${path.basename(filePath)}`);
}

// Find all markdown files recursively
function findMarkdownFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      findMarkdownFiles(filePath, fileList);
    } else if (filePath.endsWith('.md')) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

// Main sync function
function syncArticles() {
  console.log('Starting article synchronization with permanent ID assignment...');
  
  // Load existing JSON
  let existingIssues = [];
  if (fs.existsSync(ISSUES_JSON_PATH)) {
    try {
      existingIssues = JSON.parse(fs.readFileSync(ISSUES_JSON_PATH, 'utf-8'));
    } catch (e) {
      console.error('Failed to parse existing issues_data.json', e);
      existingIssues = [];
    }
  }

  // Build raw archive source_url map
  const RAW_ARCHIVES_DIR = path.join(ROOT_DIR, 'content/00_議事録原本_Raw_Archives');
  const rawArchiveMap = {};
  if (fs.existsSync(RAW_ARCHIVES_DIR)) {
    const rawMarkdownFiles = findMarkdownFiles(RAW_ARCHIVES_DIR);
    for (const filePath of rawMarkdownFiles) {
      const rawContent = fs.readFileSync(filePath, 'utf-8');
      const { data } = parseFrontmatter(rawContent);
      if (data.source_url) {
        const basename = path.basename(filePath, '.md');
        rawArchiveMap[basename] = data.source_url;
      }
    }
  }

  const markdownFiles = findMarkdownFiles(SOURCE_DIR);
  
  // First pass: build mapping and assign IDs to Markdowns
  const articleMap = {};
  const processedFiles = [];

  for (const filePath of markdownFiles) {
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    const { data, content, rawYaml } = parseFrontmatter(rawContent);

    const basename = path.basename(filePath, '.md');
    if (basename.includes('次期入間市総合計画')) {
       console.log('--- DEBUG START ---');
       console.log('File path:', filePath);
       console.log('Parsed data:', data);
       console.log('--- DEBUG END ---');
    }

    if (!data.title) {
      if (basename.includes('次期入間市総合計画')) console.log('DEBUG: Skipped because NO TITLE');
      continue;
    }

    // Process files marked as published, archive, or unlisted
    if (!['published', 'archive', 'unlisted'].includes(data.status)) {
      console.log(`Skipping ${basename}: status is ${data.status || 'undefined'}`);
      continue;
    }
    
    // Determine ID: check Markdown frontmatter first
    let id = data.id;
    let existingIndex = existingIssues.findIndex(item => item.id === id);

    // If no ID in markdown, try to match by title from JSON, otherwise generate new
    if (!id) {
      existingIndex = existingIssues.findIndex(item => item.title === data.title || item.title === `"${data.title}"`);
      id = existingIndex >= 0 ? existingIssues[existingIndex].id : crypto.randomBytes(6).toString('hex');
      
      // Permanently write this ID back to the Markdown file
      writeIdToMarkdown(filePath, rawContent, rawYaml, id);
    }

    articleMap[basename] = id;
    processedFiles.push({ filePath, basename, id, data, content, existingIndex });
  }

  // Transform WikiLinks using the articleMap
  function transformWikiLinks(content) {
    return content.replace(/\[\[([^\]]+)\]\]/g, (match, inner) => {
      let linkPath = inner;
      let linkText = '';

      if (inner.includes('|')) {
        const parts = inner.split('|');
        linkPath = parts[0].trim();
        linkText = parts[1].trim();
      } else {
        linkPath = inner.trim();
        linkText = linkPath.split('/').pop().replace('.md', '');
      }

      const linkBasename = linkPath.split('/').pop().replace('.md', '');

      if (articleMap[linkBasename]) {
        return `[${linkText}](/issues/${articleMap[linkBasename]})`;
      } else if (rawArchiveMap[linkBasename] || rawArchiveMap[linkPath]) {
        const sourceUrl = rawArchiveMap[linkBasename] || rawArchiveMap[linkPath];
        const displayText = inner.includes('|') ? linkText : `[${linkText}]`;
        return `<a href="${sourceUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline decoration-blue-300 decoration-1 underline-offset-2">${displayText}</a>`;
      } else {
        const displayText = inner.includes('|') ? linkText : `[${linkText}]`;
        return `<span class="text-gray-500 text-sm bg-gray-100 px-1 py-0.5 rounded border border-gray-200" data-original-path="${linkPath}">${displayText}</span>`;
      }
    });
  }

  // サイドカー easy_view JSON を解決し、記事 ID 一致と鮮度を検証する
  function loadEasyView(filePath, basename, articleId, articleUpdated) {
    const dir = path.dirname(filePath);
    const specificPath = path.join(dir, `${basename}_easy.json`);
    const sharedPath = path.join(dir, 'easy_view.json');

    let targetPath = null;
    let requireMatchingId = false;

    if (fs.existsSync(specificPath)) {
      targetPath = specificPath;
    } else if (fs.existsSync(sharedPath)) {
      targetPath = sharedPath;
      requireMatchingId = true;
    }

    if (!targetPath) return null;

    try {
      const parsed = JSON.parse(fs.readFileSync(targetPath, 'utf-8'));
      if (requireMatchingId && parsed.articleId !== articleId) {
        return null;
      }
      if (parsed.articleId && parsed.articleId !== articleId) {
        console.warn(`[WARN] ${path.basename(targetPath)} の articleId (${parsed.articleId}) が記事 ID (${articleId}) と一致しません。スキップします。`);
        return null;
      }
      if (articleUpdated && parsed.sourceUpdated && String(articleUpdated) > String(parsed.sourceUpdated)) {
        console.warn(`[WARN] ${basename}: easy_view (${parsed.sourceUpdated}) が本編更新日 (${articleUpdated}) より古いため、内容更新を確認してください。`);
      }
      return parsed;
    } catch (err) {
      console.error(`[ERROR] ${targetPath} の JSON パースに失敗しました:`, err);
      return null;
    }
  }

  let updatedCount = 0;
  let addedCount = 0;

  // Second pass: Process content and generate final JSON
  const finalIssuesData = [];

  for (const fileObj of processedFiles) {
    const { filePath, basename, id, data, content, existingIndex } = fileObj;
    const articleUpdated = typeof data.updated === 'string' ? data.updated : '';
    const easyView = loadEasyView(filePath, basename, id, articleUpdated);

    // 1. Process standard Markdown Images: ![alt](path)
    let processedContent = content.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, imgPath) => {
      if (imgPath.startsWith('http')) return match;

      let absoluteImgPath = '';
      if (!imgPath.startsWith('/')) {
        absoluteImgPath = path.resolve(path.dirname(filePath), imgPath);
      }
      
      const fileName = path.basename(imgPath);
      
      if (!absoluteImgPath || !fs.existsSync(absoluteImgPath)) {
         const attachmentsFallbackPath = path.join(ROOT_DIR, 'content/Attachments', fileName);
         if (fs.existsSync(attachmentsFallbackPath)) {
           absoluteImgPath = attachmentsFallbackPath;
         }
      }

      if (absoluteImgPath && fs.existsSync(absoluteImgPath)) {
        const destPath = path.join(PUBLIC_IMAGES_DIR, fileName);
        fs.copyFileSync(absoluteImgPath, destPath);
        return `<img src="/images/${fileName}" alt="${alt || fileName}" class="w-full h-auto rounded-xl shadow-md my-6" loading="lazy" />`;
      }

      return match;
    });

    // 2. Process Obsidian Images: ![[path]]
    processedContent = processedContent.replace(/!\[\[([^\]]+)\]\]/g, (match, imgPath) => {
      if (imgPath.startsWith('http')) return match;

      let absoluteImgPath = '';
      if (!imgPath.startsWith('/')) {
        absoluteImgPath = path.resolve(path.dirname(filePath), imgPath);
      }
      
      const fileName = path.basename(imgPath);
      
      if (!absoluteImgPath || !fs.existsSync(absoluteImgPath)) {
         const attachmentsFallbackPath = path.join(ROOT_DIR, 'content/Attachments', fileName);
         if (fs.existsSync(attachmentsFallbackPath)) {
           absoluteImgPath = attachmentsFallbackPath;
         }
      }

      if (absoluteImgPath && fs.existsSync(absoluteImgPath)) {
        const destPath = path.join(PUBLIC_IMAGES_DIR, fileName);
        fs.copyFileSync(absoluteImgPath, destPath);
        return `<img src="/images/${fileName}" alt="${fileName}" class="w-full h-auto rounded-xl shadow-md my-6" loading="lazy" />`;
      }

      return match;
    });

    // 3. Transform WikiLinks using the articleMap
    processedContent = transformWikiLinks(processedContent);

    // 4. Downgrade GitHub Alerts to plain blockquotes
    // Matches > [!NOTE], > [!TIP], > [!info] etc and removes the tag
    processedContent = processedContent.replace(/^>\s*\[![A-Za-z]+\]\s*(.*)$/gm, '> $1');

    const issueEntry = {
      id: id,
      title: data.title,
      date: data.date || '',
      // 更新日・SEO用メタデータを任意フィールドとして引き継ぐ（空キーは配列になるため文字列型を確認）
      updated: articleUpdated,
      seo_title: typeof data.seo_title === 'string' ? data.seo_title : '',
      seo_description: typeof data.seo_description === 'string' ? data.seo_description : '',
      tags: Array.isArray(data.tags) ? data.tags : (data.tags ? [data.tags] : []),
      status: data.status || 'draft',
      content: processedContent,
      easyView: easyView
    };

    // Replace or push based on JSON array tracking
    const existingFinalIndex = finalIssuesData.findIndex(item => item.id === id);
    if (existingFinalIndex >= 0) {
       finalIssuesData[existingFinalIndex] = issueEntry;
       updatedCount++;
    } else {
       finalIssuesData.push(issueEntry);
       if (existingIndex < 0) addedCount++; else updatedCount++;
    }
  }

  fs.writeFileSync(ISSUES_JSON_PATH, JSON.stringify(finalIssuesData, null, 2), 'utf-8');
  console.log(`Sync complete! Final entry count: ${finalIssuesData.length} (Added new: ${addedCount})`);
}

syncArticles();
