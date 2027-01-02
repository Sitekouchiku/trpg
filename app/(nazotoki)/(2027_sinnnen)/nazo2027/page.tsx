import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { Klee_One } from "next/font/google";
import { connection } from "next/server";
import { rows } from "./questions";

// 出題の文章に使う楷書風フォント
const kaisho = Klee_One({ weight: "600", subsets: ["latin"], preload: false });

// ヒント枠の文章。増減はここで。
// 出題
const orders: string[] = [
  "下のルールに従い、マスを埋めよ",
  "そうそう、ことばは大事にとっておこう",
];

// 説明
const guides: string[] = [
  
  "重要：意味ある単語にならないものがあります（できるだけ意味があるものにしたけどね）",
  
];

// 補足・訂正
const notices: string[] = [
  "2027/1/1時点で公開されている情報から出題しています。",
  "ヒントが欲しい場合は言ってください",
  "訂正などは適宜タケナカ支部に送ります",
  "訂正１：青背景「中」右下は(2)ではなく(3)です",
  "2027/1/2 14:30頃：お助けを追加しましたよ"
];

// 塗り方を推理するための例（1＝黒、0＝白、1文字につき3マス）
const examples: [string, string][] = [
  ["かるた", "011 111 011"],
  ["ゆきがっぱ", "011 001 010 010 010"],
  ["かきぞめ", "011 001 110 101"],
  ["じゅうばこ", "100 010 111 010 011"],
  ["ちょうじゃ", "001 010 111 100 010"],
  ["わなげ", "011 111 000"],
];

// ゼッケンの上下に帯を入れる（帯の色, 地の色, 下の帯の色）
const bib = (top: string, base: string, bottom = top) =>
  `linear-gradient(${top} 0 20px, ${base} 20px calc(100% - 20px), ${bottom} calc(100% - 20px))`;

// ゼッケン番号順（1〜21）のたすきの色
const colors: string[] = [
  "#7ed957", // 青山学院
  bib("#000", "#a0185c"), // 國學院
  "linear-gradient(#c8102e 50%, #fff 50%)", // 順天堂
  "#8b1e3f", // 早稲田
  "#d7000f", // 中央
  "#bbaed9", // 駒澤
  "#ffd900", // 城西
  bib("#d7000f", "#fff", "#0057b8"), // 創価
  bib("#e2231a", "#b5b5b6"), // 帝京
  "#f4a6c0", // 日本
  "#17334f", // 東洋
  "#6f2c91", // 中央学院
  bib("#00206b", "#fff"), // 東海
  bib("#005239", "#fff", "#8b1e3f"), // 専修
  bib("#006a4e", "#fff"), // 東京農業
  "#0077c8", // 山梨学院
  "#a8e063", // 大東文化
  "#27348b", // 神奈川
  "#fff", // 日本体育
  bib("#1d2a5b", "#f08300"), // 法政
  bib("#d7000f", "#fff"), // 学生連合
];

const frame = { border: "1px solid #888", borderRadius: 10, padding: "20px 24px" };
const pins = [{ top: 6, left: 8 }, { top: 6, right: 8 }, { bottom: 6, left: 8 }, { bottom: 6, right: 8 }];

const sides = ["l", "c", "r"];
const labels = ["左", "中", "右"];
// 答えが単体では意味を持たない問題（赤枠にする）
const fragments = new Set(["4-l", "8-l", "8-c", "9-c", "14-l", "19-l", "19-c", "20-l"]);

// public/nazo2027 にある画像を「大学番号-l / -c / -r」で引けるようにする
function findImages() {
  const dir = path.join(process.cwd(), "public", "nazo2027");
  const images = new Map<string, string>();
  if (!existsSync(dir)) return images;

  for (const file of readdirSync(dir)) {
    const m = file.match(/^0*(\d+)-([lcr])\.(png|jpe?g|svg|webp|gif)$/i);
    if (m) images.set(`${m[1]}-${m[2].toLowerCase()}`, `/nazo2027/${file}`);
  }
  return images;
}

// 1〜20番はシャッフルし、最後の21番（学生連合）は一番下に固定する
function shuffledOrder() {
  const last = rows.length - 1;
  const list = Array.from({ length: last }, (_, i) => i);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return [...list, last];
}

function Pins() {
  return (
    <>
      {pins.map((pos, i) => (
        <span
          key={i}
          aria-hidden
          style={{ position: "absolute", ...pos, width: 8, height: 8, borderRadius: 4, background: "#ddd", border: "1px solid #666" }}
        />
      ))}
    </>
  );
}

// 見本のゼッケン（たすき付き）
function BibSample() {
  return (
    <svg viewBox="0 0 260 220" width="100%" style={{ maxWidth: 260, display: "block", margin: "0 auto" }} role="img" aria-label="たすきとゼッケン">
      <rect width="260" height="220" rx="12" fill="#888" />
      <polygon points="200,0 240,0 60,90 20,90" fill="#fff" />
      <rect x="30" y="70" width="200" height="135" rx="4" fill="#fff" stroke="#666" />
      <rect x="30" y="70" width="200" height="38" fill="#d7000f" />
      <text x="62" y="98" fill="#fff" fontSize="26" textAnchor="middle">★</text>
      <rect x="84" y="83" width="120" height="12" fill="#fff" />
      {[[38, 78], [222, 78], [38, 197], [222, 197]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#ddd" stroke="#666" />
      ))}
    </svg>
  );
}

// 塗り方の例（3マス1組）
function Cells({ bits }: { bits: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {bits.split(" ").map((group, i) => (
        <span key={i} style={{ display: "flex", border: "1px solid #888" }}>
          {[...group].map((b, k) => (
            <span key={k} style={{ width: 18, height: 18, background: b === "1" ? "#000" : "#fff" }} />
          ))}
        </span>
      ))}
    </div>
  );
}

export default async function Nazo2027() {
  await connection(); // 表示のたびに順番を変える（ビルド時に固定させない）
  const images = findImages();
  const order = shuffledOrder();

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>箱根のなぞ駅伝 2027</h1>
      <p style={{ margin: "8px 0 24px" }}>駅伝に絡めた問題を用意しました。ぜひ楽しんでいってください。</p>

      {/* ヒント枠：ゼッケン・ルール・塗り方をまとめる */}
      <section style={{ ...frame, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>年賀状に記せ</h2>
        <BibSample />

        {/* 出題：ベージュの枠に楷書 */}
        <div
          className={kaisho.className}
          style={{ margin: "16px 0", padding: "16px 20px", background: "#f5ecd7", color: "#2b2118", border: "3px double #8a6d3b", fontSize: 20, lineHeight: 2, textAlign: "center" }}
        >
          {orders.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        {/* 説明：普通の文章 */}
        <div style={{ margin: "16px 0", fontSize: 14, lineHeight: 1.9 }}>
          {guides.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        {/* 補足・訂正：事務連絡風のゴシック */}
        <div
          style={{ margin: "16px 0", padding: "8px 12px", borderTop: "1px solid #888", borderBottom: "1px solid #888", fontFamily: "'Hiragino Sans', 'Yu Gothic', 'Noto Sans JP', sans-serif", fontSize: 12, lineHeight: 1.8 }}
        >
          {notices.map((line) => (
            <p key={line}>※ {line}</p>
          ))}
          <p>
            ※ 大会の情報は、
            <a href="https://www.hakone-ekiden.jp/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
              箱根駅伝の公式サイト
            </a>
            から見られます。
          </p>
        </div>

        {examples.map(([word, bits]) => (
          <div key={word} style={{ marginTop: 12 }}>
            {word}
            <Cells bits={bits} />
          </div>
        ))}
      </section>

      {/* 問題：たすきの色の背景に、ゼッケンの形で表示 */}
      {order.map((r) => (
        <section key={r} style={{ ...frame, background: colors[r], position: "relative", marginBottom: 16, padding: "28px 24px" }}>
          <Pins />
          {rows[r].q.map((text, j) => {
            const src = images.get(`${r + 1}-${sides[j]}`);
            return (
              <div
                key={j}
                style={{ marginTop: 8, padding: "4px 8px", whiteSpace: "pre-line", overflowWrap: "anywhere", background: "#fff", color: "#000" }}
              >
                {labels[j]}　
                {src ? (
                  <img
                    src={src}
                    alt={`${labels[j]}の謎`}
                    style={{ display: "block", maxWidth: "100%", margin: "0 auto", boxSizing: "border-box", border: fragments.has(`${r + 1}-${sides[j]}`) ? "3px solid #e60033" : "2px solid #1d3147", borderRadius: 12 }}
                  />
                ) : (
                  text
                )}
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}