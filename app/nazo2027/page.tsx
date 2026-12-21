import { rows, order } from "./questions";

// 塗り方を推理するための例（1＝黒、0＝白、1文字につき3マス）
const examples: [string, string][] = [
  ["かるた", "011 111 011"],
  ["おせち", "111 101 001"],
  ["こままわし", "011 111 111 011 101"],
  ["すごろく", "111 010 111 011"],
  ["はねつき", "011 101 011 001"],
  ["ゆきがっぱ", "011 001 010 010 010"],
];

const line = { borderTop: "4px solid #b3202a", padding: "12px 0 20px" };
const h2 = { fontSize: 20, fontWeight: 700 };

export default function Nazo2027() {
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>新春なぞ駅伝 2027</h1>
      <p style={{ margin: "8px 0 24px" }}>言葉を解き、塗り方を解き、たすきをつなげ。背中の数字を忘れるな。</p>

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
        const [school, qs] = rows[r];
        return (
          <section key={school} style={line}>
            <h2 style={h2}>{school}</h2>
            {qs.map(([mark, code, use], j) => (
              <p key={j} style={{ marginTop: 8, overflowWrap: "anywhere" }}>
                {["左", "中", "右"][j]}　{mark}　{code}
                {use && `（${use}）`}
              </p>
            ))}
          </section>
        );
      })}
    </main>
  );
}
