import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // URL は末尾スラッシュで統一する（/interview/komugi/）
  trailingSlash: true,
  // 姉妹サイトと同じドメインの下（例: /hanashippo）で配信するときは NEXT_PUBLIC_BASE_PATH=/hanashippo を設定する
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default nextConfig;
