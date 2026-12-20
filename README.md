# 神原みちる｜Michiru Kambara

**AI・認知科学・デザインを横断する個人ポートフォリオサイト。**

🔗 https://kambara-michiru.github.io/mypage/

## ページ

| ページ | 場所 | 中身 |
|---|---|---|
| ホーム | `index.html` | 自己紹介、作ったもの（代表4つ）、研究、最近のこと |
| 自己紹介 | `about/` | 構成する要素（動く関係図）、強み、これまで |
| もっと知る | `about/more/` | よく使う言葉、影響を受けた本、書いたもの（検索には出さない） |
| 作ったもの | `work/` | 全13件。メニューと同じ5つのまとまりの写真カード |
| 作品 | `work/kaira/` `work/island/` `work/ai-apps/` `work/ml/` | KaiRA、島アプリ、AI組み込みアプリ、機械学習で遊ぶ |
| 研究 | `research/` | 卒業研究、学修の歩み、輪読、これから |
| メディア | `media/` | 学生メディア LFDA |
| 404 | `404.html` | 見つからないとき |

## 作り

素の HTML / CSS / TypeScript を Vite でまとめています。React と three.js は、3Dのエフェクトだけに使います。

```
├── *.html, about/ work/ research/ media/   ページの中身
├── styles.css        デザイントークンと全体の見た目
├── src/site.ts       言語、動きを止める、メニュー、写真の拡大、一覧のしぼりこみ
├── src/elements.ts   関係図のデータ（部品は src/relation-graph.js）
├── src/effects/      WebGL のエフェクト
├── vite.config.ts    共通の頭・足、日英の書き方、CSP
├── images/ assets/ pdf/
└── docs/design-handoff.md   デザインから実装への引き継ぎ書
```

ページの書き方（`vite.config.ts` がビルド時に展開）:

- `<!--#head 題名||Title ## 説明-->` `<!--#header work-->` `<!--#footer-->` … 共通の部品
- `[[日本語||English]]` … 日英の文章。属性の中でも使える
- `{{root}}` … サイトの先頭への相対パス
- `ext="1"` … 外部リンク（別タブ）

## デザイン

「書斎の窓辺」。紙とインクの落ち着きに、午後の光の暖かさを足す。色・文字・余白は `styles.css` の `:root` にまとめています。

| 素材 | 使う場所 | 決まりごと |
|---|---|---|
| 紙 | 文章・カード | 平ら、細い罫線、影なし |
| 光 | 背景の雰囲気 | 淡いテラコッタとくすみブルーの、ぼけた光。動かない |
| ガラス | 応えてくれるもの | 影はここだけ |

文字は Noto Serif JP / Source Serif 4 / Zen Kaku Gothic New / Inter。このサイトから配り、外部には読みに行きません。

## 使いやすさと安全

- キーボードだけで使える。動きは「動きを止める」ボタンと `prefers-reduced-motion` で止まる
- アクセス解析・広告・Cookie は使わない（言語と動きの設定だけ、見る人のブラウザに保存）
- CSP を設定し、外部のスクリプトは読み込まない。GitHub Actions はコミットで固定
- 写真は位置情報などを消してから載せる。許可のない人の顔はぼかす

## エフェクト層（2026年10月リニューアル）

WebGL のエフェクトは、HTMLのページに「島」として後から差し込んでいます。
WebGL が使えない環境では何も差し込まず、ページはそのまま読めます。

| 場所 | ライブラリ | 何を表しているか | コード |
|---|---|---|---|
| ヒーローのロボット | [three.js](https://threejs.org/examples/#webgl_animation_skinning_morph) + R3F（RobotExpressive：Tomás Laulhé／Quaternius、改変 Don McCurdy、CC0） | あいさつするロボット。手を振る・カーソルを目で追う・ナビに合わせてうなずく／グッド／ジャンプ・画面外でさみしい顔。ヒーローを離れると右下の台に小さく移り、ずっとそばにいる（PCで作品を見ている間は左の一覧の下。404では主役。スクロール中は薄くなり、スクロールの速さに合わせていっしょに歩く。「これから」では3Dを見守る、クリックでページ先頭へ、連絡先で手を振る）。色はピーチとミルクにして、ほっぺを足した | `src/effects/HeroRobot.tsx` |
| ヒーロー背景 | 自作シェーダー（素の WebGL） | 縦溝ガラス（フルーテッドガラス）越しの光。ピーチ・テラコッタ・くすみブルーの光がゆっくり漂い、畝ごとに像が反転して、光の点にだけ細い反射の筋が走る。カーソルの光がついてくる | `src/effects/HeroLight.tsx` |
| ヒーローの「見る」ナビ | [liquid-glass-js](https://github.com/dashersw/liquid-glass-js) | 光を屈折するガラス。本物の `<a>` リンクをそのまま中に入れている | `src/effects/heroGlass.ts` |
| これから — 画面から、空間へ | [React Three Fiber](https://github.com/pmndrs/react-three-fiber) + drei | スクロールに合わせて「画面（薄い板）→ からだ → 目（視線）→ 内側の灯」へ変わるガラス | `src/effects/VisionScene.tsx` |

- ロボットのモデルは `src/effects/assets/robot.glb`（約460KB）。ヒーローの文字が出たあとに読み込む。
- 入口は `src/effects/main.tsx`。3D シーンは画面に近づいてから読み込む（初回表示を軽く保つ）。
- `prefers-reduced-motion` のときはグラデーションとロボットのしぐさを止め、スクロール連動だけ残す。
- liquid-glass-js は npm 配布が無いため `src/vendor/liquid-glass.js` に同梱（MIT、`src/vendor/LIQUID-GLASS-LICENSE.txt`）。本家はページを html2canvas で撮影するが、ここでは動くグラデーションを毎フレーム直接テクスチャに流し込んでいる。
- `three` は `0.169.0` に固定。

## 動かす

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ に本番用ファイル
```

`main` に push すると、GitHub Actions が GitHub Pages に公開します。
