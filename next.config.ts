import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // 重複していた旧概要記事を詳細検証版（かんたん表示・開示公文書・動画あり）へ恒久リダイレクト統合
        source: "/issues/0d22e1dcc4c4",
        destination: "/issues/cb1824b1416e",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
