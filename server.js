// デプロイ検証用リファレンス（投票アプリ・questions / answers）
// 14-A → Week 15 の手順に厳密に沿った「正解の実物」。
// チャット版（デプロイ検証_リファレンスアプリ）と骨格は同一。中身だけ投票アプリ。
require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

// ── DB接続（.env の変数名は 15-6 の配布テンプレートと同一）──────────────
// ★リスク検証ポイント①：AI生成 server.js がこの4つの変数名と一致するか。
//   ここでは 15-6 の .env（DB_HOST/DB_USER/DB_PASSWORD/DB_NAME）に合わせている。
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// ── API（Ex-0 の投票アプリ設計と同じ形）──────────────────────────────
// try/catch を付けておく：DB接続に失敗しても、プロセスを落とさず 500 を返す。
//   （付けないと async の中の失敗が unhandled rejection になり、サーバーごと落ちる。
//    VPS で .env の変数名が違う等のときに、この差が「pm2 logs で原因が見える」に効く）

// GET /api/questions ── 質問と選択肢の一覧（answers を questions にネストして返す）
//   Ex-0 の JSON設計どおり：[{ id, question_text, answers: [{ id, answer_text, vote_count }] }]
app.get("/api/questions", async (req, res) => {
  try {
    const questions = await pool.query("SELECT * FROM questions ORDER BY id");
    const answers = await pool.query("SELECT * FROM answers ORDER BY id");
    const result = questions.rows.map((q) => ({
      ...q,
      answers: answers.rows.filter((a) => a.question_id === q.id),
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/votes/:id ── 指定した選択肢に1票入れる（vote_count + 1）
//   ボディ不要。URLパラメータの id だけ。RETURNING * で投票後の1件を返す（Week 6-7 の書き方）。
app.post("/api/votes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "UPDATE answers SET vote_count = vote_count + 1 WHERE id = $1 RETURNING *",
      [id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── ビルドした React 画面を配信（15-3）────────────────────────────
// 教材どおり相対パス "frontend/dist"。pm2 start を「リポジトリ直下」で行えば動く。
// ★リスク検証ポイント②：pm2 の起動ディレクトリがズレると画面が出ない。
//   より堅牢にするなら path.join(__dirname, "frontend/dist") にできる（README参照）。
app.use(express.static("frontend/dist"));

// ── ポート（15-5：process.env.PORT。3000 固定にしない）──────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`起動： http://localhost:${PORT}`);
});
