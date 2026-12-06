# hanamomo 公式サイト

HTML/CSS/JSだけの静的サイトです。サーバー不要・完全無料で公開できます。

## 公開手順（Cloudflare Pages / GitHub Pages どちらも無料）
### Cloudflare Pages（おすすめ・独自ドメイン無料SSL）
1. GitHubにこのフォルダをアップロード（新規リポジトリ）
2. Cloudflare → Workers & Pages → Pages → GitHubと連携 → ビルドコマンド空欄、出力ディレクトリ `/`
3. 公開URL（例 `https://hanamomo.pages.dev`）が発行される

### GitHub Pages
リポジトリの Settings → Pages → Branch: main / root を選択。

## 公開前に必ずやること
- `https://hanamomo.pages.dev` を実際のURLに一括置換（index.html / robots.txt / sitemap.xml / llms.txt）
- LINE STORE・note・グッズショップ・SNS・メールの各リンク差し替え（index.html内の `store.line.me` `note.com` `suzuri.jp` `hello@example.com`）
- スタンプ名・グッズ名・紹介文を実物に差し替え
- `images/ogp.png`（1200×630）を用意
- 画像は `GPT画像プロンプト集.md` を参照

## note記事の自動表示
GitHubの Settings → Secrets and variables → Actions → Variables に `NOTE_USER`（noteのURLの末尾のID）を登録。
毎朝 `data/articles.json` が自動更新されます（手動実行も可）。

## 公開後のSEO
- Google Search Console にサイトを登録し sitemap.xml を送信
- Bing Webmaster Tools も登録（ChatGPT検索・Copilot対策）
- 新しいスタンプ・グッズを追加したら、HTMLのカードとJSON-LDの ItemList も更新
