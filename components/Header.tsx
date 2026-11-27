import Link from "next/link";
import { Logo } from "@/components/Logo";
import { MobileMenu } from "@/components/MobileMenu";
import { SITE } from "@/data/site";

const NAV = [
  { href: "/interview/", label: "インタビュー" },
  { href: "/theme/", label: "テーマから読む" },
  { href: "/about/", label: "はなしっぽとは" },
];

/** 画面が狭いときは、ロゴ・「話を読む」ボタン・メニューのボタンだけにする（ほかのリンクはメニューの中） */
export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur">
      <div className="container-page relative flex h-16 items-center justify-between gap-3 min-[768px]:h-20">
        <Link href="/" aria-label={`${SITE.name} ホーム`} className="group flex shrink-0 items-center gap-4 py-1">
          <Logo />
          <span aria-hidden="true" className="hidden text-[0.75rem] text-sub min-[1160px]:inline">
            {SITE.descriptor}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <nav aria-label="メイン">
            <ul className="flex items-center gap-1 text-[0.875rem] font-bold">
              {NAV.map((n) => (
                <li key={n.href} className="hidden min-[960px]:block">
                  <Link href={n.href} className="inline-flex min-h-11 items-center px-3 hover:underline hover:decoration-lilac hover:decoration-2 hover:underline-offset-8">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li className="min-[960px]:ml-2">
                <Link href="/join/" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-paper px-5 text-[0.8125rem] font-bold whitespace-nowrap transition-colors hover:border-lilac hover:bg-lilac min-[960px]:text-[0.875rem]">
                  話を聞かせる
                </Link>
              </li>
            </ul>
          </nav>
          <MobileMenu links={[...NAV, { href: "/join/", label: "話を聞かせる（取材の応募）" }]} />
        </div>
      </div>
    </header>
  );
}
