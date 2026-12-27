# binarynumber.jp トップページ

## 公開前の確認
ZIPを解凍し、index.html をブラウザで開きます。PC・スマートフォンの幅で表示が自動で切り替わります。開発ツールでスマートフォン表示を確認できます。

## GitHub Pages への登録
GitHub のリポジトリに、このフォルダの中身（index.html、style.css、assets、CNAME、robots.txt、sitemap.xml、.nojekyll、README.md）をルートへ配置してください。
Settings → Pages で公開元を設定します（例：main ブランチの / (root)）。
独自ドメイン binarynumber.jp については、Pages の Custom domain と取得元 DNS の設定を行い、HTTPS が利用可能になってから Enforce HTTPS を有効にします。DNS の設定値は GitHub の公式案内と現在のドメイン設定を確認してください。既存のメール用 DNS は変更しないでください。

## 更新方法
- 紹介文・商品リンク・SEO：index.html
- 画像サイズ・棚の位置やスマートフォン調整：style.css
- 画像：assets/ 内で同名ファイルを差し替え
- 法人版発売時：bnchalk-business.webp を差し替え、index.html の法人版リンク・alt・aria-label・JSON-LD の記載を更新してください。
- PCのみ上部に binarynumber（ページ先頭）と about（ブランド紹介）のナビゲーションを表示し、全体の最大幅を1000pxに設定しています。
- PCで左右に余白がある場合、元の黒板背景をCSSで部分表示し、木漏れ日のある背景にしています。
- BOOTHの3商品リンクは新しいタブで開きます。
- PCでは下段3マスは空欄のままです。追加製品はHTML及びCSSの位置指定を増やしてください。
- スマートフォンでは3商品を1列の棚に並べ、空欄の棚は省略しています。
- OGPとfaviconは最新版の提供素材をWeb用形式に変換しました。
- HTML/CSSのみで動作し、外部ライブラリやビルド処理は不要です。
