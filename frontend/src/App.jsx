import { useState, useEffect } from "react";

function App() {
  const [questions, setQuestions] = useState([]); // 初期値は空配列（14-8）

  // ── 取得（GET）：初回表示で1回だけ（14-A ステップ2）──────────────
  // fetch は先頭 / なし（Week 8 のルール／14-A ステップ1）。
  //   返る形＝[{ id, question_text, answers: [{ id, answer_text, vote_count }] }]（Ex-0）
  useEffect(() => {
    fetch("api/questions")
      .then((res) => res.json())
      .then(setQuestions);
  }, []); // [] ＝ 初回のみ

  // ── 投票（POST）：ボタン操作で送る（14-A ステップ3）──────────────
  // ボディ不要・URL に選択肢の id を付けるだけ（Ex-0 の設計）。
  const handleVote = (answerId) => {
    fetch("api/votes/" + answerId, { method: "POST" })
      .then((res) => res.json())
      .then((updated) => {
        // updated ＝ 投票後の選択肢1件 { id, answer_text, vote_count }
        // 該当する1件だけ差し替える。push はしない・新しい配列で更新（Week 12・13）。
        setQuestions((prev) =>
          prev.map((q) => ({
            ...q,
            answers: q.answers.map((a) => (a.id === updated.id ? updated : a)),
          }))
        );
      });
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>デプロイ検証 投票アプリ</h1>
      {questions.map((q) => (
        <div key={q.id}>
          <h2>{q.question_text}</h2>
          <ul>
            {q.answers.map((a) => (
              <li key={a.id}>
                <button onClick={() => handleVote(a.id)}>
                  {a.answer_text}（{a.vote_count}票）
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default App;
