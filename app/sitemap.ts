import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";
import { getAllInterviews, getAnimalIndex, getThemeIndex } from "@/lib/content";

// noindex のページ（話の少ないテーマ・どうぶつ）は入れない
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE.url}${path}`;
  const all = getAllInterviews();
  const latest = all[0]?.publishedAt;
  return [
    ...["/", "/interview/", "/theme/", "/about/", "/join/", "/privacy/"].map((p) => ({ url: url(p), lastModified: ["/", "/interview/"].includes(p) ? latest : undefined })),
    ...getThemeIndex()
      .filter((t) => t.count >= 2)
      .map((t) => ({ url: url(`/theme/${t.slug}/`) })),
    ...getAnimalIndex()
      .filter((k) => k.count >= 2)
      .map((k) => ({ url: url(`/animal/${k.slug}/`) })),
    ...all.map((s) => ({ url: url(`/interview/${s.slug}/`), lastModified: s.updatedAt ?? s.publishedAt })),
  ];
}
