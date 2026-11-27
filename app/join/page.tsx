import { TextPage } from "@/components/TextPage";
import { SITE } from "@/data/site";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "話を聞かせてくれる方へ（取材の流れ）",
  description: `${SITE.name}のインタビューを受けてくださる飼い主さんを募集しています。取材も掲載も、費用はかかりません。取材の流れをまとめました。`,
  path: "/join/",
});

export default function JoinPage() {
  return (
    <TextPage
      crumbs={[{ href: "/join/", label: "話を聞かせてくれる方へ" }]}
      title={
        <>
          うちの子の話、
          {/* 「聞かせてください」の途中で折れないように、ひとかたまりにする */}
          <span className="inline-block">聞かせてください。</span>
        </>
      }
      lead={<p>特別なできごとがなくてもかまいません。出会った日のこと、好きなところ、いまの毎日。「うちの子の話ならいくらでもできる」という方に、お話を聞いています。</p>}
    >
      <section aria-labelledby="who">
        <h2 id="who">お話を聞きたい方</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>ペットと一緒に暮らしている方、暮らしていた方。犬、猫、うさぎ、鳥、ハムスターなど、種類は問いません。</li>
          <li>迎えたばかりの方も、長く一緒にいる方も、見送った方も。</li>
        </ul>
      </section>

      <section aria-labelledby="flow">
        <h2 id="flow">取材の流れ</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>下のフォームから、お問い合わせください。「インタビューを受けたい」とひとこと書いていただければ大丈夫です。</li>
          <li>編集部からご連絡し、ご都合のよい日にちをご相談します。お話はオンライン（ビデオ通話）でうかがいますので、ご自宅からそのままご参加いただけます。</li>
          <li>オンラインでお話をうかがいます。お話しいただける範囲で大丈夫です。記事に載せる写真は、お手持ちのペットの写真を、のちほどお送りいただきます。</li>
          <li>できあがった原稿をお送りしますので、ご確認をお願いします。直したいところや、載せたくないところがあれば、ご遠慮なくお知らせください。</li>
          <li>ご確認いただけましたら、{SITE.name}に掲載させていただきます。公開のときには、あらためてご連絡します。</li>
        </ol>
      </section>

      <section aria-labelledby="send">
        <h2 id="send">お問い合わせはこちらから</h2>
        <p>取材も掲載も無料です。費用はかかりません。</p>
        <p>
          <a href={SITE.entryFormUrl} target="_blank" rel="noopener" className="btn-primary">
            お問い合わせフォームをひらく
            <span className="sr-only">（新しいタブで開きます）</span>
          </a>
        </p>
      </section>
    </TextPage>
  );
}
