-- 14-A ステップ5 / Week 15-4 で使う schema.sql（投票アプリ版）
-- CREATE TABLE IF NOT EXISTS なので何度流しても安全。
-- ★チャット版（messages 1テーブル）との違い＝ここが2テーブルであること。
--   15-4 の「自分のテーブルを VPS に作る」を「意味のあるデモ」にできる。
CREATE TABLE IF NOT EXISTS questions (
  id            SERIAL PRIMARY KEY,
  question_text TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS answers (
  id          SERIAL PRIMARY KEY,
  question_id INTEGER REFERENCES questions(id),  -- 外部キー：1つの質問に複数の選択肢（1対多）
  answer_text TEXT NOT NULL,
  vote_count  INTEGER DEFAULT 0
);

-- ── 初期データ（何度流しても増えないようガード）──────────────────────
-- 投票アプリは「表示するお題」がないと画面が空になるので、質問1つ＋選択肢3つを入れておく。
-- NOT EXISTS で、既にデータがあるときは INSERT しない＝psql -f を繰り返しても安全。
INSERT INTO questions (question_text)
SELECT '好きなプログラミング言語は？'
WHERE NOT EXISTS (SELECT 1 FROM questions);

INSERT INTO answers (question_id, answer_text)
SELECT q.id, a.txt
FROM questions q
CROSS JOIN (VALUES ('JavaScript'), ('Python'), ('Java')) AS a(txt)
WHERE q.question_text = '好きなプログラミング言語は？'
  AND NOT EXISTS (SELECT 1 FROM answers);

-- Ex（発展・認証）をやる場合はここに users も足す：
-- CREATE TABLE IF NOT EXISTS users (
--   id       SERIAL PRIMARY KEY,
--   username TEXT UNIQUE NOT NULL,
--   password TEXT NOT NULL
-- );
