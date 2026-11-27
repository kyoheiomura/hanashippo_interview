import Link from "next/link";
import { TalkMark } from "@/components/Logo";
import { Sisters } from "@/components/Sisters";
import { TextPage } from "@/components/TextPage";
import { SITE } from "@/data/site";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: `${SITE.name}とは`,
  description: `${SITE.name}は、ペットと暮らす人に、うちの子の話をじっくり聞くインタビューメディアです。なぜ飼い主さんに聞くのか、名前の意味をまとめました。`,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <TextPage
        crumbs={[{ href: "/about/", label: `${SITE.name}とは` }]}
        title={`${SITE.name}とは`}
        lead={<p>{SITE.name}は、ペットと暮らす人に、うちの子の話をじっくり聞くインタビューメディアです。聞いた話を、本人の言葉のまま載せています。</p>}
      >
        <section aria-labelledby="why">
          <h2 id="why">なぜ、飼い主さんに聞くのか</h2>
          <p>ペットと暮らしていると、分からないことが次々に出てきます。本や専門家の記事は、正しいやり方を教えてくれます。けれど、「ほかの家では実際どうしているのか」は、なかなか見えません。</p>
          <p>留守番のあいだ、どうしているのか。年をとった子と、どう過ごしているのか。見送ったあと、どうやって毎日を続けているのか。{SITE.name}は、そういう話を、ひとりずつ聞いて載せていきます。答えを出すためではなく、「うちだけじゃなかった」と思える話を増やすためです。</p>
        </section>

        <section aria-labelledby="name">
          <h2 id="name" className="flex items-center gap-3">
            <TalkMark className="h-9 w-[2.7rem]" />
            名前のこと
          </h2>
          <p>「はなしっぽ」は、「話」と「しっぽ」を合わせた名前です。</p>
          <p>うちの子は、言葉のかわりに、しっぽで気持ちを伝えてくれます。そして、ふきだしの先のとがったところも「しっぽ」と呼びます。飼い主さんの話と、うちの子のしっぽ。ロゴは、しっぽのあるふきだしです。</p>
        </section>

        <section aria-labelledby="next">
          <h2 id="next">読む・話す</h2>
          <p className="flex flex-wrap gap-3">
            <Link href="/interview/" className="btn-primary">
              飼い主さんの話を読む
            </Link>
            <Link href="/join/" className="btn-outline !min-h-14">
              うちの子の話を聞かせる
            </Link>
          </p>
        </section>
      </TextPage>

      <section aria-labelledby="sister" className="container-page pt-16 min-[768px]:pt-24">
        <h2 id="sister" className="section-title reveal">
          姉妹サイト
        </h2>
        <div className="mt-8">
          <Sisters />
        </div>
      </section>
    </>
  );
}
