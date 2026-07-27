# デプロイ検証用リファレンスアプリ（投票アプリ・questions / answers）

14-A → Week 15 の手順を**教員が「自分のアプリ」として通す**ためのアプリ。
**2周目（15-4以降）の動画で、教員のデモ用「自分のアプリ」として使う想定。**
チャット版（`デプロイ検証_リファレンスアプリ/`）と骨格は同一で、中身だけ投票アプリ（Ex-0 の設計）。

- 1周目（15-1〜15-3）＝**共通チャットアプリ**（別物）
- 2周目（15-4〜15-8）＝**このアプリ＝教員の「自分のアプリ」**

チャットと見た目が違い、テーブルが2つ（questions・answers）あるので、
15-4 の `psql -f schema.sql`（自分のテーブルを VPS に作る）を「意味のあるデモ」にできる。

## 構成と手順の対応

```
デプロイ検証_投票アプリ/          ← ここが「リポジトリ直下」
├── server.js          Express＋pg。GET /api/questions（ネスト）・POST /api/votes/:id
├── package.json       Express側の依存（express・pg・dotenv）
├── schema.sql         questions＋answers の2テーブル＋初期データ（14-A ステップ5 / 15-4）
├── .env.example       .env の見本（実際の .env は push しない）
├── .gitignore         node_modules・.env のみ除外（dist は除外しない＝15-5）
└── frontend/          Vite＋React（15-1 でここに移す想定）
    ├── vite.config.js  base:'./'（15-2）＋ proxy "/api"（14-A）
    └── src/App.jsx     useEffect+fetch（GET）／handleVote（POST）・相対パス・先頭 / なし
```

| ファイル/設定 | 対応する教材 |
| --- | --- |
| `frontend/vite.config.js` の `proxy: { "/api": ... }` | 14-A ステップ1 |
| `App.jsx` の `fetch("api/questions")`（先頭 / なし） | 14-A ステップ1・Week 8 |
| `App.jsx` の `useEffect`（GET）／`handleVote`（POST） | 14-A ステップ2・3 |
| `App.jsx` の `map`＋スプレッドで1件差し替え（push しない） | Week 12・13 の回収 |
| `schema.sql`（2テーブル） | 14-A ステップ5・15-4 |
| `vite.config.js` の `base:'./'` | 15-2 |
| `server.js` の `express.static("frontend/dist")` | 15-3 |
| `server.js` の `process.env.PORT` | 15-5 |

## API（Ex-0 の設計どおり）

| メソッド | URL | 説明 |
| --- | --- | --- |
| GET | `/api/questions` | 質問と選択肢の一覧（answers を questions にネスト） |
| POST | `/api/votes/:id` | 指定した選択肢に1票（`vote_count` +1）・`RETURNING *` で投票後の1件を返す |

## ローカル検証（15-1〜15-3をローカルで再現）

```bash
# 1) 依存インストール
npm install
cd frontend && npm install && cd ..

# 2) DB用意（ローカル）：.env.example を .env にコピーして値を合わせ、psql -f schema.sql
#    （PostgreSQL が動いていること。schema.sql が初期データも入れるので、すぐ投票できる）

# 3) 開発モード（14-A の状態）＝ターミナル2つ
#    ターミナルA： node server.js            （3000）
#    ターミナルB： cd frontend && npm run dev  （5173）→ http://localhost:5173
#    → 選択肢ボタンをクリックすると票が増える／リロードしても残れば永続化 OK

# 4) 本番の形をローカルで再現（15-2・15-3）
cd frontend && npm run build && cd ..   # frontend/dist ができる
node server.js                          # npm run dev は止める
#    → http://localhost:3000 だけで画面もデータも出れば本番と同じ形
```

## VPSデプロイ（15-4〜15-6）

1. GitHub に push（`frontend/dist` も commit＝15-5）
2. VPS に SSH → `pm2 delete chat`（ポート空け）→ `git clone` → `npm install --production`
3. `.env` を手で作る（15-6 ステップ2・**変数名を server.js と一致させる**）
4. `psql -f schema.sql`（15-4）── **2テーブル＋初期データが入る**
5. `pm2 start server.js --name myapp`（**リポジトリ直下で**）
6. 公開 URL を開く

## 検証で特に見るリスク（チャット版と同じ）

1. **`.env` 変数名の一致**（`DB_HOST/DB_USER/DB_PASSWORD/DB_NAME`）。AI生成 server.js が別名だと DB接続で落ちる。
2. **`express.static("frontend/dist")` は相対パス**。`pm2 start` をリポジトリ直下でやらないと画面が出ない。堅牢版は `path.join(__dirname, "frontend/dist")`。
3. **`base:'./'` 忘れ → 真っ白**（エラーが出ない）。`/s01/` 配下で `/assets/...` が404。
4. React Router を使う場合のみ SPA fallback（`app.get("*", ...)`）が要る。このアプリは Router 不使用なので不要。

## ⚠️ 収録・検証の前に

- **OneDrive/Google Drive の外に置いてから `npm install`・ビルド・収録する**こと（`node_modules` 同期・ビルド停止・`.github/workflows` 削除失敗の事故が起きるため）。このフォルダは設計資料として OneDrive 内にあるので、収録用には別の場所（例：`C:\Users\suzuk\websys-dryrun\`）へコピーして使う。
- **2周目（15-4 / 15-6 の新規 clone・`.env`・`pm2 delete chat`・`pm2 start`・`psql -f schema.sql`）はまだ実機未検証**。この投票アプリで動画を撮る前に、一度 VPS まで通しておくと安全。
