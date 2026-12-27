import { rows } from "./(nazotoki)/(2027_sinnnen)/nazo2027/questions";

const message = "ことしもよろしくおねがいします";

const table = rows.map((row) => ({
  school: row.school,
  chars: [...row.q.map((text) => text.split("（")[0]).join("")],
}));

// 21×7の一覧
console.table(
  Object.fromEntries(
    table.map((t, i) => [`${i + 1} ${t.school}`, Object.fromEntries(t.chars.map((c, k) => [k + 1, c]))]),
  ),
);

// 7文字でない行
table.forEach((t, i) => {
  if (t.chars.length !== 7) console.log(`NG ${i + 1} ${t.school}: ${t.chars.length}文字`);
});

// 足りない文字
const missing = [...message].filter((ch) => !table.some((t) => t.chars.includes(ch)));
console.log(missing.length ? `足りない文字: ${missing.join("")}` : "必要な文字はそろっています");