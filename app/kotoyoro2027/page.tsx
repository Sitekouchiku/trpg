import { schools } from "./kaisetsu";

// 見た目はここでまとめて指定しているので、本文のタグに style を書く必要はありません。
const css = `
  html { scroll-behavior: smooth; }
  .kotoyoro { max-width: 640px; margin: 0 auto; padding: 32px 16px; line-height: 2; }
  .kotoyoro h1 { font-size: 26px; font-weight: 700; margin-bottom: 24px; text-align: center; }
  .kotoyoro h2 { font-size: 22px; font-weight: 700; margin: 48px 0 12px; }
  .kotoyoro h3 { font-size: 19px; font-weight: 700; margin: 32px 0 12px; border-bottom: 2px solid #888; }
  .kotoyoro h4 { font-size: 17px; font-weight: 700; margin: 24px 0 8px; }
  .kotoyoro p { margin: 12px 0; }
  .kotoyoro a { text-decoration: underline; }
  .kotoyoro nav { border: 1px solid #888; border-radius: 8px; padding: 12px 16px; }
  .kotoyoro table { margin: 12px auto; border-collapse: collapse; }
  .kotoyoro th, .kotoyoro td { border: 1px solid #888; padding: 2px 12px; text-align: center; }
  .kotoyoro img { width: 100%; height: auto; border: 1px solid #888; border-radius: 12px; }
  .kotoyoro .schools { display: flex; flex-direction: column; padding-left: 1.5em; font-size: 14px; }
  .kotoyoro .scroll { overflow-x: auto; }
  .kotoyoro .grid th, .kotoyoro .grid td { padding: 2px 8px; }
  .kotoyoro .grid .name { text-align: left; white-space: nowrap; font-size: 13px; }
  .kotoyoro .grid .pick { background: rgba(248, 80, 95, 0.3); font-weight: 700; }
  .kotoyoro .grid sup { font-size: 10px; margin-left: 1px; }
`;

// 最後の謎で引くマス [文字, ゼッケン]
const last: [string, string][] = [
  ["こ", "3-6"], ["と", "4-6"], ["し", "2-5"], ["も", "14-6"], ["よ", "11-6"],
  ["ろ", "10-4"], ["し", "17-1"], ["く", "13-7"], ["お", "1-2"], ["ね", "16-3"],
  ["が", "12-7"], ["い", "5-5"], ["し", "20-3"], ["ま", "18-7"], ["す", "7-6"],
];

const sides = [["l", "左"], ["c", "中"], ["r", "右"]];

// 63問の答えを、大学ごとに 左・中・右 とつなげた7文字（kaisetsu.ts の答えから自動で作ります）
const grid: string[][] = schools.map((s) => [...s.q.map(([answer]) => answer).join("")]);

// 上の last の「行-列」に、読む順番（1〜15）を振る
const pick = new Map(last.map(([, bib], i) => [bib, i + 1]));

export default function Kotoyoro2027() {
  return (
    <main className="kotoyoro" id="top">
      <style>{css}</style>

      <h1>ことしもよろしくおねがいします</h1>

      <p>全問クリアおめでとう。</p>
      <p>
        今回の謎解きはお楽しみいただけたかな？ぜひ感想を聞かせてほしい。
        <br />
        では、解説に移っていこう。
      </p>

      {/* href="#○○" と id="○○" が同じ所へ飛びます */}
      <h2>解説目次</h2>
      <nav>
        <p><a href="#rule">➀ 黒塗り規則の見つけ方</a></p>
        <p><a href="#puzzles">➁ 63問の謎の解説</a></p>
        <div className="schools">
          {schools.map((s, i) => (
            <a key={s.name} href={`#school-${i + 1}`}>{i + 1}. {s.name}</a>
          ))}
        </div>
        <p><a href="#last">➂ 最後の謎の解き方</a></p>
      </nav>

      <h3 id="rule">➀ 黒塗り規則の見つけ方</h3>
      <p>例を見ると、ひらがな1文字につき3マスです。あとは、3マスがそれぞれ何を表すかを考えます。</p>
      <table>
        <thead>
          <tr><th>マス</th><th>黒になる条件</th></tr>
        </thead>
        <tbody>
          <tr><td>1マス目</td><td>あ・さ・な・ま・ら行</td></tr>
          <tr><td>2マス目</td><td>あ・う・お段</td></tr>
          <tr><td>3マス目</td><td>濁点・半濁点・小書きではない</td></tr>
        </tbody>
      </table>
      <p>
        1マス目は行を、2マス目は段を、1つおきに塗り分けています。たとえば「か」は、か行なので白、あ段なので黒、清音なので黒。
        つまり「白・黒・黒」です。
      </p>
      <p>
        塗るのは21行×21マスで、1行が1つの大学です。何行目に塗るかは、その大学の<b>ゼッケン番号</b>で決まります。
        第103回箱根駅伝のゼッケン番号は、次のとおりです。
      </p>
      <table>
        <thead>
          <tr><th>ゼッケン</th><th>大学</th></tr>
        </thead>
        <tbody>
          <tr><td>1〜10番</td><td>前回大会の順位順のシード校</td></tr>
          <tr><td>11〜20番</td><td>予選会を通過した大学（11番は東洋大学から）</td></tr>
          <tr><td>21番</td><td>関東学生連合</td></tr>
        </tbody>
      </table>
      <p>
        大会の詳しい情報は、<a href="https://www.hakone-ekiden.jp/" target="_blank" rel="noopener noreferrer">箱根駅伝の公式サイト</a>から見られます。
      </p>
      <p>
        つまり、1番の青山学院大学の左・中・右の答え（合わせて7文字）が1行目、2番の國學院大学の答えが2行目、…、
        21番の関東学生連合が21行目です。3問の答えを順につなげると、ちょうど7文字＝21マスで1行になります。
      </p>
      <p>
        どの問題がどの大学のものかは、背景の色から見分けます（➁で説明します）。
        21行すべてを塗ると、21×21のQRコードが現れます。
      </p>

      <h3 id="puzzles">➁ 63問の謎の解説</h3>
      <p>
        問題の背景の色は、各大学の<b>襷（たすき）の色</b>です。問題の順番は混ぜてあるので、色を手がかりにどの大学かを特定し、
        その大学のゼッケン番号の行に答えを塗ります。ちなみに、右下の(2)とかは答えの文字数を表しています。
      </p>
      {schools.map((s, i) => (
        <section key={s.name}>
          <h4 id={`school-${i + 1}`}>{i + 1}．{s.name}</h4>
          {s.q.map(([answer, text], j) => (
            <div key={j}>
              <p><b>{sides[j][1]}：{answer}</b></p>
              <img src={`/nazo2027/${i + 1}-${sides[j][0]}.svg`} alt={`${s.name} ${sides[j][1]}の謎`} loading="lazy" />
              <p>{text || "解説は準備中です。"}</p>
            </div>
          ))}
          <p><a href="#top">▲ 上へ戻る</a></p>
        </section>
      ))}

      <h3 id="last">➂ 最後の謎の解き方</h3>
      <p>
        「彼らの胸に聞いてみよう」の「胸」は、選手が胸に付けるゼッケンのことです。
        ゼッケンには「大学番号-個人番号」が書かれています。
      </p>
      <p>
        大学番号は、塗った升目の<b>行</b>。個人番号は、左から<b>何文字目</b>か。
        たとえば「3-6」は、3行目（順天堂大学）の6文字目「こ」です。
      </p>
      <p>
        最初のページに「そうそう、ことばは大事にとっておこう」と書いてありました。この「ことば」は、63問の答えのことです。
        大学ごとに左・中・右の答えをつなげると、ちょうど7文字になります。これを大学番号の順に21行並べたのが、次の表です。
      </p>
      <div className="scroll">
        <table className="grid">
          <thead>
            <tr>
              <th>大学番号・大学</th>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((row, i) => (
              <tr key={i}>
                <td className="name">{i + 1}. {schools[i].name}</td>
                {row.map((ch, j) => {
                  const order = pick.get(`${i + 1}-${j + 1}`);
                  return (
                    <td key={j} className={order ? "pick" : undefined}>
                      {ch}
                      {order && <sup>{order}</sup>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>色が付いた15マスが、ゼッケンで指されるところです。右上の小さい数字は、読む順番です。</p>
      <table>
        <thead>
          <tr><th>順</th><th>ゼッケン</th><th>文字</th></tr>
        </thead>
        <tbody>
          {last.map(([ch, bib], i) => (
            <tr key={i}><td>{i + 1}</td><td>{bib}</td><td>{ch}</td></tr>
          ))}
        </tbody>
      </table>
      <p>上から読むと「ことしもよろしくおねがいします」。</p>
    </main>
  );
}