"use client";

import { useState } from "react";

// 行（あ・か・さ…）と、その行に含まれる文字（清音）
const GYO = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "やゆよ", "らりるれろ", "わゐゑを"];
const SMALL: Record<string, string> = { ぁ: "あ", ぃ: "い", ぅ: "う", ぇ: "え", ぉ: "お", っ: "つ", ゃ: "や", ゅ: "ゆ", ょ: "よ", ゎ: "わ", ゕ: "か", ゖ: "け" };
const YA_DAN = [0, 2, 4]; // や・ゆ・よ の段
const WA_DAN = [0, 1, 3, 4]; // わ・ゐ・ゑ・を の段

// 1文字を3マス（1＝黒）にする。使えない文字は null
function convert(raw: string): number[] | null {
  const ch = raw.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)); // カタカナ→ひらがな
  const small = ch in SMALL;
  const nfd = (small ? SMALL[ch] : ch).normalize("NFD");
  const gyo = GYO.findIndex((g) => g.includes(nfd[0]));
  if (gyo < 0) return null;
  const idx = GYO[gyo].indexOf(nfd[0]);
  const dan = gyo === 7 ? YA_DAN[idx] : gyo === 9 ? WA_DAN[idx] : idx;
  const seion = !small && nfd.length === 1;
  return [gyo % 2 === 0 ? 1 : 0, dan % 2 === 0 ? 1 : 0, seion ? 1 : 0];
}

// ページ上部のタイトルと説明文。書き換えはここで。
const title = "塗り方ヒント";
const description = "入力した用語を、白と黒のマスに変換します。";

const CELL = 18;

export default function Algorithm() {
  const [text, setText] = useState("");
  // 空白は無視し、使えない文字は null（×で表示）
  const groups = [...text.replace(/\s/g, "")].map(convert);

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{title}</h2>
      <p style={{ marginBottom: 12 }}>{description}</p>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="用語を入力(非対応文字は×が出ます。)"
        style={{ display: "block", width: "100%", padding: 8, fontSize: 16, border: "1px solid #888", borderRadius: 4, background: "transparent", color: "inherit" }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        {groups.map((group, i) =>
          group ? (
            <span key={i} style={{ display: "flex", border: "1px solid #888" }}>
              {group.map((b, k) => (
                <span key={k} style={{ width: CELL, height: CELL, background: b === 1 ? "#000" : "#fff" }} />
              ))}
            </span>
          ) : (
            <span
              key={i}
              style={{ width: CELL * 3 + 2, height: CELL + 2, display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              ×
            </span>
          )
        )}
      </div>
    </main>
  );
}