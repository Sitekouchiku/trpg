import { order } from "./questions";

// 塗り方を推理するための例（1＝黒、0＝白、1文字につき3マス）
const examples: [string, string][] = [
  ["かるた", "011 111 011"],
  ["おせち", "111 101 001"],
  ["こままわし", "011 111 111 011 101"],
  ["すごろく", "111 010 111 011"],
  ["はねつき", "011 101 011 001"],
  ["ゆきがっぱ", "011 001 010 010 010"],
];

// ゼッケンの上下に帯を入れる（帯の色, 地の色, 下の帯の色）
const bib = (top: string, base: string, bottom = top) =>
  `linear-gradient(${top} 0 20px, ${base} 20px calc(100% - 20px), ${bottom} calc(100% - 20px))`;

// ゼッケン番号順（1〜21）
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

// ゼッケン番号順（0始まり）の謎 [左, 中, 右]。未作成の大学は「準備中」になります。
const puzzles: Record<number, string[]> = {
  0: [
    "かきくけこ → かこ\nさしすせそ → さそ\nあいうえお → ？",
    "たすきを外せ\nすみたどきり",
    "1・2 → どれ\n3・4 → みふぁ\n5・6 → ？",
  ],
  1: [
    "くじびき － くき ＝ ？",
    "🦓 🍺 🍋\n先頭だけが走る",
    "出口の「口」が「木」になった",
  ],
  2: [
    "H　O　H",
    "いろはの一番手が、おにぎりの黒い服を着た",
    "とら・いぬ → らぬ\nたこ・うし → ？",
  ],
};

const line = { borderTop: "4px solid #b3202a", padding: "12px 0 20px" };
const h2 = { fontSize: 20, fontWeight: 700 };

export default function Nazo2027() {
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>新春なぞ駅伝 2027</h1>
      <p style={{ margin: "8px 0 24px" }}>たすきをつなげ。</p>

      <section style={line}>
        <h2 style={h2}>塗り方の掟</h2>
        {examples.map(([word, bits]) => (
          <div key={word} style={{ marginTop: 12 }}>
            {word}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {bits.split(" ").map((group, i) => (
                <span key={i} style={{ display: "flex", border: "1px solid #888" }}>
                  {[...group].map((b, k) => (
                    <span key={k} style={{ width: 18, height: 18, background: b === "1" ? "#000" : "#fff" }} />
                  ))}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* 見本のゼッケン。大学名と番号は架空 */}
      <figure style={{ margin: "0 auto 24px", width: 260, textAlign: "center" }}>
        <svg viewBox="0 0 260 220" width="100%" role="img" aria-label="たすきとゼッケンの見本">
          <rect width="260" height="220" rx="12" fill="#888" />
          <polygon points="200,0 240,0 60,90 20,90" fill="#fff" />
          <rect x="30" y="70" width="200" height="135" rx="4" fill="#fff" stroke="#666" />
          <rect x="30" y="70" width="200" height="38" fill="#d7000f" />
          <text x="62" y="98" fill="#fff" fontSize="26" textAnchor="middle">★</text>
          <rect x="84" y="83" width="120" height="12" fill="#fff" />
          <text x="130" y="148" fill="#000" fontSize="32" fontWeight="700" textAnchor="middle">見本大</text>
          <text x="130" y="188" fill="#14246b" fontSize="30" fontWeight="700" textAnchor="middle">22 - 1</text>
          {[[38, 78], [222, 78], [38, 197], [222, 197]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#ddd" stroke="#666" />
          ))}
        </svg>
        <figcaption style={{ marginTop: 4 }}>例</figcaption>
      </figure>

      {order.map((r) => {
        const background = colors[r];
        return (
          <section
            key={r}
            style={{
              background, position: "relative", marginBottom: 16, padding: "28px 24px", borderRadius: 10,
              border: "1px solid #888",
            }}
          >
            {[{ top: 6, left: 8 }, { top: 6, right: 8 }, { bottom: 6, left: 8 }, { bottom: 6, right: 8 }].map((pin, i) => (
              <span
                key={i}
                aria-hidden
                style={{ position: "absolute", ...pin, width: 8, height: 8, borderRadius: 4, background: "#ddd", border: "1px solid #666" }}
              />
            ))}
            {(puzzles[r] ?? ["準備中", "準備中", "準備中"]).map((text, j) => (
              <p
                key={j}
                style={{ marginTop: 8, padding: "4px 8px", whiteSpace: "pre-line", overflowWrap: "anywhere", background: "#fff", color: "#000" }}
              >
                {["左", "中", "右"][j]}　{text}
              </p>
            ))}
          </section>
        );
      })}
    </main>
  );
}