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

      {order.map((r) => {
        const background = colors[r];
        return (
          <section
            key={r}
            style={{
              background, position: "relative", marginBottom: 16, padding: "28px 16px", borderRadius: 10,
              border: "1px solid #888",
            }}
          >
            <div style={{ position: "relative", background: "#fff", color: "#000", border: "1px solid #666", borderRadius: 4 }}>
              {/* ゼッケン上部の赤い帯（スポンサー欄を抽象化） */}
              <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, height: 44, background: "#d7000f", color: "#fff", fontSize: 24 }}>
                ★<span style={{ width: 120, height: 12, background: "#fff" }} />
              </div>
              {[{ top: 4, left: 4 }, { top: 4, right: 4 }, { bottom: 4, left: 4 }, { bottom: 4, right: 4 }].map((pin, i) => (
                <span
                  key={i}
                  aria-hidden
                  style={{ position: "absolute", ...pin, width: 8, height: 8, borderRadius: 4, background: "#ddd", border: "1px solid #666" }}
                />
              ))}
              <div style={{ padding: "8px 16px" }}>
                {(puzzles[r] ?? ["準備中", "準備中", "準備中"]).map((text, j) => (
                  <p key={j} style={{ marginTop: 8, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                    {["左", "中", "右"][j]}　{text}
                  </p>
                ))}
              </div>
              <div aria-hidden style={{ textAlign: "center", color: "#14246b", fontSize: 32, fontWeight: 700, paddingBottom: 8 }}>
                ？？ - ？
              </div>
            </div>
          </section>
        );
      })}
    </main>
  );
}
