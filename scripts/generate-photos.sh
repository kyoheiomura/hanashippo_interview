#!/bin/bash
# 掲載イメージ（ダミー）用の写真を AI（Codex 組み込みの image_gen）で作る。人の顔は写さない（手もと・ひざ・後ろ姿まで）。
#   bash scripts/generate-photos.sh          … まだ無い写真だけ作る
#   FORCE=1 bash scripts/generate-photos.sh  … すべて作り直す
#   ONLY=ume-cover bash scripts/generate-photos.sh … 1枚だけ作り直す
set -u
cd "$(dirname "$0")/.."
P=public/images/interview
LOG_DIR=artifacts/photos
mkdir -p "$P" "$LOG_DIR"

STYLE="Documentary editorial photograph for a Japanese magazine interview about living with a pet, shot at the owner's real home in Japan, soft natural window light, authentic lived-in interior, gentle warm colors, shallow depth of field, sharp focus on the animal. No human faces visible anywhere (people are shown only as hands, lap, legs or from behind). No text, no letters, no logos, no watermark."

KOMUGI="a medium-sized light tan mixed-breed Japanese rescue dog with upright ears, a slim body and cautious gentle eyes, wearing a navy harness"
UME="a very old, thin calico cat with a slightly scruffy coat and gentle half-closed eyes"
TARO="a young black-and-tan Shiba Inu dog wearing a red collar"
CATS="three cats (a brown tabby, a black-and-white tuxedo cat, and a cream-colored cat)"
MOCHI="a small Holland Lop rabbit with orange-and-white fur and droopy ears"
LEO="an elderly golden retriever with a white-gray muzzle and kind eyes"

gen() { # gen <名前> <サイズ> <プロンプト>
  local out="$P/$1.jpg"
  if [ -n "${ONLY:-}" ] && [ "$ONLY" != "$1" ]; then return; fi
  if [ -f "$out" ] && [ "${FORCE:-0}" != "1" ] && [ -z "${ONLY:-}" ]; then echo "あり: $out"; return; fi
  local raw="$LOG_DIR/$1.png"
  rm -f "$raw" # 前の画像が残っていると、新しい画像で上書きされない
  codex exec --sandbox workspace-write --skip-git-repo-check --cd "$PWD" "Codex 組み込みの image_gen ツール（gpt-image-2）を直接呼んで画像を1枚作ってください。
API キーも Python/Node スクリプトも不要です。

プロンプト: '$3 $STYLE'
サイズ: $2
保存先: $raw" > "$LOG_DIR/$1.log" 2>&1
  sips -s format jpeg -s formatOptions 84 "$raw" --out "$out" > /dev/null && echo "できた: $out"
}

V=1024x1280   # 縦 4:5（記事の顔写真）
H=1536x1024   # 横 3:2（本文の写真）

gen komugi-cover $V "$KOMUGI lying relaxed on a beige living room rug right beside a woman sitting on the floor, the woman seen only from the shoulders down in a linen shirt, her hand resting on the rug close to the dog without touching it. Vertical portrait framing." &
gen ume-cover $V "$UME curled up asleep on the lap of an older woman wearing a moss green wool cardigan, sitting in an armchair by a window, her hands resting gently on the cat, seen only from the shoulders down. Vertical portrait framing." &
gen taro-cover $V "$TARO sitting on the step of a Japanese apartment entryway (genkan) looking up, next to the legs of a person in office trousers holding a work bag who has just come home, seen from the waist down, evening light. Vertical portrait framing." &
gen cats-cover $V "$CATS on a tall wooden cat tower by a bright window, each cat on a different level, a woman's hand reaching up to the lowest cat from the edge of the frame. Vertical portrait framing." &
wait
gen mochi-cover $V "$MOCHI sitting like a loaf on a gray rug next to a young person sitting cross-legged on the floor of a small one-room apartment, only knees and hands visible, one hand resting beside the rabbit. Vertical portrait framing." &
gen leo-cover $V "$LEO lying on the wooden floor of a sunny Japanese living room by a sliding glass door, an adult's hand and a child's small hand both resting on his back, people seen only as arms. Vertical portrait framing." &
gen komugi-1 $H "$KOMUGI peeking out cautiously from under a wooden dining table, body half hidden behind chair legs, in a quiet Japanese living-dining room. Horizontal framing." &
gen komugi-2 $H "A woman's open palm holding a small dog treat, and $KOMUGI stretching her neck forward to sniff it from a careful distance, living room floor level. Horizontal framing." &
wait
gen ume-1 $H "$UME walking slowly up a small carpeted pet step placed beside a low sofa, a low-entry litter box and a heated pet mat visible in the cozy room. Horizontal framing." &
gen ume-2 $H "A small tray on a wooden floor with a shallow dish of wet cat food, a feeding syringe and a folded towel, with $UME sitting beside it and an older woman's hands arranging the tray. Horizontal framing." &
gen taro-1 $H "$TARO asleep inside an open dog crate with a blanket in a tidy living room during the day, a small white pet camera on a shelf nearby, nobody home. Horizontal framing." &
gen taro-2 $H "$TARO on a leash walking happily along a quiet Japanese residential street at dusk between the legs of two people, seen from behind at low angle, street lamps just turning on. Horizontal framing." &
wait
gen cats-1 $H "Three ceramic cat food bowls placed far apart in three corners of a kitchen-dining room, with $CATS each eating from its own bowl. Horizontal wide framing." &
gen cats-2 $H "A black-and-white tuxedo cat sitting on top of a tall bookshelf looking down warily at a brown tabby cat on the floor below, in a Japanese apartment living room. Horizontal framing." &
gen mochi-1 $H "$MOCHI eating timothy hay from a wooden hay rack inside a clean indoor rabbit enclosure, a ceramic water bowl beside. Horizontal framing." &
gen mochi-2 $H "$MOCHI stretched out flat and relaxed on a rug while a young person's hand gently strokes its back, evening lamp light in a small apartment. Horizontal framing." &
wait
gen leo-1 $H "A worn red dog leash and a large leather collar hanging on a wall hook beside the front door of a Japanese house, soft afternoon light, a pair of walking shoes below. No dog in the picture. Horizontal framing." &
gen leo-2 $H "$LEO walking slowly along a park path covered with autumn leaves, seen from behind, together with the legs of an adult and a child walking beside him. Horizontal framing." &
gen top-poodle $H "Outdoor scene, not indoors: a fluffy apricot-red toy poodle with a round teddy-bear cut, wearing a small light blue harness, running joyfully toward the camera across the sunny green grass of a Japanese riverside park, mouth open in a happy panting smile, curly ears bouncing, paws mid-stride, a leash trailing loosely back to its owner, a person in their early thirties in white sneakers, jeans and a casual light jacket jogging a few steps behind, seen only from the chest down and softly blurred. Bright daylight, blue sky, green trees, no cherry blossoms. The dog large in the center of the frame with open space around it. Horizontal framing." &
wait
echo "完了"
