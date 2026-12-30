"use client";

import { useState } from "react";
import Kotoyoro2027 from "../kotoyoro2027/page";
import { rows } from "../nazo2027/questions";

const message = "ことしもよろしくおねがいします";

// 第103回の区間エントリー（2026/12/29発表）の1〜7区。並び順がそのまま個人番号（1〜7）
const runners: Record<string, string[]> = {
  "青山学院": ["榅山一颯", "飯田翔大", "小河原陽琉", "鳥井健太", "松田祐真", "遠藤大成", "松田煌希"],
  "國學院": ["浅野結太", "森松彩夢", "辻原輝", "野田顕臣", "髙石樹", "鼻野木悠翔", "古井海成"],
  "順天堂": ["大下智矢", "吉岡大翔", "井上朋哉", "松尾和真", "小林侑世", "三宅勇希", "永原颯磨"],
  "早稲田": ["本田桜二郎", "鈴木琉胤", "多田真", "増子陽太", "工藤慎作", "山﨑一吹", "山田晃央"],
  "中央": ["濵口大和", "池田慶次郎", "本間颯", "岡田開成", "長谷川大翔", "並川颯太", "田原琥太郎"],
  "駒澤": ["上岡煌", "土間董哉", "鈴木大翔", "林晄生", "安原海晴", "小沼虎白", "谷中晴"],
  "城西": ["橋本健市", "柴田侑", "渡邉勇利", "熊井志岳", "村木風舞", "田村亘之介", "大場崇義"],
  "創価": ["織橋巧", "西山修平", "齊藤大空", "村上遵世", "迫紘太", "齋藤一筋", "田村幸太"],
  "帝京": ["設楽琉惺", "楠岡由浩", "佐藤誠悟", "原悠太", "浅川侑大", "廣田陸", "耒田晴登"],
  "日本": ["山口彰太", "シャドラック・キップケメイ", "石川悠斗", "木村恭也", "川野陸翔", "髙澤颯", "高田眞朋"],
  "東洋": ["松井海斗", "宮崎優", "迎暖人", "濵中尊", "木村隆晴", "内堀勇", "生天目温"],
  "中央学院": ["米田昂太", "市川大世", "長部虎太郎", "徳善龍", "小川優晴", "日数谷隼人", "西手新陽"],
  "東海": ["近藤寿樹", "永本脩", "矢口陽太", "藤田悠", "岩根正悟", "松山唯人", "杉浦柊人"],
  "専修": ["丹柊太郎", "サミュエル・ガユ", "上山詩樹", "平松龍青", "安斎陸久", "佐藤瑞城", "西野寛太郎"],
  "東京農業": ["栗本航希", "前田和摩", "井坂光", "植月俊太", "藤谷海空斗", "山内悠良", "菅原匠人"],
  "山梨学院": ["和田瑛登", "ブライアン・キピエゴ", "占部大和", "平井翼", "松岡一星", "小丸統玄", "傳法谷元"],
  "大東文化": ["近江亮", "和田麻里", "棟方一楽", "藤原幹大", "上田翔大", "若林司", "中澤真大"],
  "神奈川": ["北村海智", "上田航大", "木村駿太", "佐藤柊斗", "鈴木富大", "大岩蓮", "由井蓮"],
  "日本体育": ["夏見虹郎", "佐藤大和", "山本琉生", "𠮷田黎大", "永見進之介", "山上勇希", "星野愁"],
  "法政": ["加庭翔太", "野田晶斗", "岩上貴徳", "古川一琉", "福田大馳", "湯田陽平兵", "大枝颯太"],
  "学生連合": ["阿部宥人", "佐野颯人", "成沢翔英", "小林晴琉", "島居優成", "尾島樹", "小柴裕士郎"],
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