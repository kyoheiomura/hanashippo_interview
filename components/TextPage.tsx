import type { ReactNode } from "react";
import { type Crumb } from "@/components/Breadcrumbs";
import { PageHero } from "@/components/Parts";

/** 読み物ページ（取材のご案内・ポリシーなど）の共通の形 */
export function TextPage({ crumbs, title, lead, children }: { crumbs: Crumb[]; title: ReactNode; lead?: ReactNode; children: ReactNode }) {
  return (
    <>
      <PageHero crumbs={crumbs} title={title} lead={lead} />
      <div className="container-page">
        <div className="container-text card mx-auto mt-8 space-y-12 p-7 min-[768px]:p-12 [&_h2]:text-[1.25rem] [&_h2]:font-extrabold min-[768px]:[&_h2]:text-[1.5rem] [&_li]:text-[0.9375rem] [&_ol]:mt-4 [&_p]:mt-4 [&_ul]:mt-4">
          {children}
        </div>
      </div>
    </>
  );
}
