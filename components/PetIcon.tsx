import Image from "next/image";

type Source = { photo: { src: string }; iconPosition?: string; iconZoom?: number };

/**
 * うちの子の小さな写真。丸くは切り抜かない（姉妹サイトと同じ見え方になるので）。
 * 白いふちのある角丸のスナップ写真を、少しだけ傾けて置く。並ぶときは、傾きが交互になる（tilt="alt"）。
 * 原稿の iconPosition（顔のある位置）を中心に、iconZoom 倍に寄る。
 */
export function PetIcon({ of, className = "size-14", sizes = "120px", tilt = "left" }: { of: Source; className?: string; sizes?: string; tilt?: "left" | "right" | "none" }) {
  const rotate = tilt === "left" ? "-rotate-[5deg]" : tilt === "right" ? "rotate-[4deg]" : "";
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-[26%] border-[3px] border-paper bg-mist transition-transform duration-300 group-hover:rotate-0 ${rotate} ${className}`}>
      <Image src={of.photo.src} alt="" fill sizes={sizes} className="object-cover" style={{ objectPosition: of.iconPosition, transformOrigin: of.iconPosition, transform: of.iconZoom ? `scale(${of.iconZoom})` : undefined }} />
    </span>
  );
}
