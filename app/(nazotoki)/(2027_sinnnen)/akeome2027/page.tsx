"use client";

import { useState } from "react";
import Kotoyoro2027 from "../kotoyoro2027/page";
import { rows } from "../nazo2027/questions";

const message = "ことしもよろしくおねがいします";

// 12/29の区間エントリー発表後に、各大学の選手名を1区から順に入れる（使うのは1〜7区だけ）
// 例： "青山学院": ["選手A", "選手B", "選手C", "選手D", "選手E", "選手F", "選手G"],
const runners: Record<string, string[]> = {
  "青山学院": [],
  "國學院": [],
  "順天堂": [],
  "早稲田": [],
  "中央": [],
  "駒澤": [],
  "城西": [],
  "創価": [],
  "帝京": [],
  "日本": [],
  "東洋": [],
  "中央学院": [],
  "東海": [],
  "専修": [],
  "東京農業": [],
  "山梨学院": [],
  "大東文化": [],
  "神奈川": [],
  "日本体育": [],
  "法政": [],
  "学生連合": [],
};

// 各大学の7文字（括弧の前だけをつなげる）
const table = rows.map((row) => ({
  school: row.school,
  chars: [...row.q.map((text) => text.split("（")[0]).join("")],
}));

// 1文字ごとに「どの大学の何区か」を決める。できるだけ同じ大学を使わない
function pick() {
  const targets = [...message].map((ch, i) => ({
    ch,
    i,
    cells: table.flatMap((t) =>
      t.chars.flatMap((c, k) => (c === ch ? [{ school: t.school, ku: k + 1 }] : [])),
    ),
  }));
  const used = new Set<string>();
  const result: { school: string; ku: number }[] = [];
  // 候補が少ない文字から先に決める
  for (const { ch, i, cells } of [...targets].sort((a, b) => a.cells.length - b.cells.length)) {
    if (cells.length === 0) throw new Error(`表に「${ch}」がありません`);
    const cell = cells.find((c) => !used.has(c.school)) ?? cells[0];
    used.add(cell.school);
    result[i] = cell;
  }
  return result;
}

export default function Akeome2027() {
  const [answer, setAnswer] = useState("");
  const [cleared, setCleared] = useState(false);
  const [wrong, setWrong] = useState(false);

  // 送信したときに答え合わせ（前後や途中の空白は無視する）
  function check(e: { preventDefault: () => void }) {
    e.preventDefault();
    const ok = answer.replace(/\s/g, "") === message;
    setCleared(ok);
    setWrong(!ok);
  }

  // 正解したら kotoyoro2027 の中身に切り替える
  if (cleared) return <Kotoyoro2027 />;

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <div style={{ textAlign: "center", marginBottom: 32, lineHeight: 2 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Congratulations!</h1>
        <p>見事QRコードを作れたね。</p>
        <p>最後の謎、解けるかな？</p>
        <p style={{ fontSize: 20, fontWeight: 700, marginTop: 16 }}>「彼らの胸に聞いてみよう」</p>
      </div>
      <ol style={{ listStyle: "none", padding: 0, maxWidth: 240, margin: "0 auto" }}>
        {pick().map(({ school, ku }, i) => (
          <li
            key={i}
            style={{ border: "1px solid #888", borderRadius: 4, background: "#fff", color: "#000", textAlign: "center", fontSize: 22, padding: "18px 12px", marginBottom: 12 }}
          >
            {runners[school]?.[ku - 1] ?? "？？？"}
          </li>
        ))}
      </ol>

      <form onSubmit={check} style={{ maxWidth: 320, margin: "32px auto 0", textAlign: "center" }}>
        <label htmlFor="answer">答えを全角ひらがなで入力してね</label>
        <input
          id="answer"
          type="text"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setWrong(false);
          }}
          autoComplete="off"
          style={{ display: "block", boxSizing: "border-box", width: "100%", margin: "8px 0", padding: "10px 12px", fontSize: 16, border: "1px solid #888", borderRadius: 4, background: "#fff", color: "#000" }}
        />
        <button type="submit" style={{ padding: "8px 32px", border: "1px solid #888", borderRadius: 4, cursor: "pointer" }}>
          送信
        </button>
        {wrong && <p role="alert" style={{ marginTop: 8 }}>ちがうみたい。もう一度考えてみて。</p>}
      </form>
    </main>
  );
}