import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { ChevronLeft, User } from 'lucide-react';
import { notFound } from 'next/navigation';
import AnchorNav from '../../../components/AnchorNav';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import MarkdownRenderer from '../../../components/MarkdownRenderer';
import { Metadata } from 'next';
import { extractDescription, isArchiveIssue } from '../../../lib/metadata';
import ArticleReaction from '../../../components/ArticleReaction';
import TallyFeedback from '../../../components/TallyFeedback';
import ArticleAnalyticsTracker from '../../../components/ArticleAnalyticsTracker';
import IssueReadingView from '../../../components/issues/IssueReadingView';
import type { EasyViewData } from '../../../types/issue-easy-view';
import { getPledgesByIssueId } from '../../../lib/pledges';

export async function generateStaticParams() {
  const dataPath = path.join(process.cwd(), 'src/data/issues_data.json');
  if (!fs.existsSync(dataPath)) return [];
  const fileContents = fs.readFileSync(dataPath, 'utf8');
  const issues = JSON.parse(fileContents);
  return issues.map((issue: any) => ({
    id: issue.id,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const dataPath = path.join(process.cwd(), 'src/data/issues_data.json');
  if (!fs.existsSync(dataPath)) return {};
  
  const fileContents = fs.readFileSync(dataPath, 'utf8');
  const issues = JSON.parse(fileContents);
  const issue = issues.find((i: any) => i.id === resolvedParams.id);
  
  if (!issue) return {};

  const seoTitle = issue.seo_title || issue.title;
  const description = extractDescription(issue.content, issue.seo_description) || issue.title;
  const isArchive = isArchiveIssue(issue);

  const dynamicImagePath = path.join(process.cwd(), 'public', 'images', 'ogp', `issue-${resolvedParams.id}.png`);
  const imageUrl = fs.existsSync(dynamicImagePath) ? `/images/ogp/issue-${resolvedParams.id}.png` : '/images/ogp/top.png';

  return {
    title: seoTitle,
    description,
    alternates: {
      canonical: `/issues/${resolvedParams.id}`,
    },
    robots: isArchive
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: `${seoTitle} | いるまオープン議会`,
      description,
      type: 'article',
      images: [{ url: imageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seoTitle} | いるまオープン議会`,
      description,
      images: [imageUrl],
    },
  };
}

// In Next.js 15 App Router, params is an async promise
export default async function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const dataPath = path.join(process.cwd(), 'src/data/issues_data.json');
  if (!fs.existsSync(dataPath)) notFound();
  
  const fileContents = fs.readFileSync(dataPath, 'utf8');
  const issues = JSON.parse(fileContents);
  
  const issue = issues.find((i: any) => i.id === resolvedParams.id);
  
  if (!issue) {
    notFound();
  }

  const contentStr = issue.content || "データがありません。";
  
  // Extract H2 headings dynamically
  const headingRegex = /^##\s+(.*)$/gm;
  const headings = [];
  let match;
  while ((match = headingRegex.exec(contentStr)) !== null) {
    const rawText = match[1].trim();
    // Clean label
    let label = rawText.replace(/[【】]/g, '');
    if (label.includes('：')) {
      label = label.split('：')[0].trim();
    }
    const id = encodeURIComponent(rawText);
    headings.push({ id, label, rawText });
  }

  const easyView = (issue.easyView || null) as EasyViewData | null;
  const relatedPledges = getPledgesByIssueId(resolvedParams.id);

  // 詳細本文ブロックの共通描画（通常表示・タブ切替表示兼用）
  const renderDetailBlock = (isTabbed: boolean) => (
    <>
      {headings.length > 0 && (
        <AnchorNav
          headings={headings}
          articleId={resolvedParams.id}
          stickyTopClass={isTabbed ? 'top-[108px]' : 'top-[60px]'}
          scrollOffset={isTabbed ? 175 : 130}
        />
      )}
      <div
        data-article-content="true"
        className="p-5 prose prose-slate prose-blockquote:not-italic prose-blockquote:font-normal max-w-none text-gray-800 text-base leading-relaxed space-y-6 break-words"
      >
        <MarkdownRenderer content={contentStr} />
      </div>
    </>
  );

  return (
    <main className="min-h-screen bg-white pb-[160px]">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100/50 h-[60px] flex items-center shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)]">
        <div className="flex items-center p-2 w-full">
          <Link href="/" className="mr-2 flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-full hover:bg-gray-100 transition-transform active:scale-[0.92]">
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </Link>
          <div className="flex-1 min-w-0 pr-4">
            <div className="text-xs font-medium text-blue-600 mb-0.5 truncate">
              {issue.tags?.[0]?.replace('issue/', '') || '市政課題'}
            </div>
            <h1 className="text-sm font-bold text-gray-900 truncate">{issue.title}</h1>
          </div>
        </div>
      </div>

      {/* コンテンツエリア（easyView ありは 3層切替、なしは従来表示） */}
      {easyView ? (
        <IssueReadingView
          articleId={resolvedParams.id}
          charCount={contentStr.length}
          easyView={easyView}
          detailContent={renderDetailBlock(true)}
        />
      ) : (
        renderDetailBlock(false)
      )}
      
      <div className="px-5 pb-8">
        {relatedPledges.length > 0 && (
          <section className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="text-xs font-extrabold text-slate-900">
                関連する市長公約の検証（{relatedPledges.length}件）
              </h2>
              <Link
                href="/pledges"
                className="text-[11px] font-bold text-sky-700 hover:underline shrink-0"
              >
                全件を見る
              </Link>
            </div>
            <ul className="space-y-2">
              {relatedPledges.slice(0, 6).map((pledge) => (
                <li key={pledge.pledge_id}>
                  <Link
                    href={`/pledges/${pledge.pledge_id}`}
                    className="block bg-white border border-slate-200 hover:border-slate-400 rounded-xl px-3 py-2 text-xs transition-colors"
                  >
                    <span className="font-mono text-[10px] font-bold text-slate-500 mr-1.5">
                      {pledge.pledge_id}
                    </span>
                    <span className="font-bold text-slate-900">{pledge.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ArticleReaction articleId={resolvedParams.id} />
        <TallyFeedback title={issue.title} />
      </div>

      {/* GA4 スクロール深度・リンククリック計測 */}
      <ArticleAnalyticsTracker articleId={resolvedParams.id} articleTitle={issue.title} />
    </main>
  );
}
