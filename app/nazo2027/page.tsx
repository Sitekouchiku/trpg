"use client";

import { useEffect, useState } from "react";
import { rows, order } from "./questions";

const KEY = "nazo2027-answers";

export default function Nazo2027() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      setAnswers(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
    } catch {}
  }, []);

  const update = (id: string, value: string) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>新春なぞ駅伝 2027</h1>
      <p style={{ margin: "8px 0 24px" }}>63問を解いて、年賀状の升目を塗ろう。</p>

      {order.map((r, i) => {
        const [school, ...qs] = rows[r];
        return (
          <section key={school} style={{ borderTop: "4px solid #b3202a", padding: "12px 0 20px" }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{school}</h2>
            {qs.map(([text, length], j) => {
              const id = `${r}-${j}`;
              return (
                <label key={id} style={{ display: "block", marginTop: 12 }}>
                  問{i * 3 + j + 1}　{text}（{length}文字）
                  <input
                    value={answers[id] ?? ""}
                    onChange={(e) => update(id, e.target.value)}
                    style={{
                      display: "block", width: "100%", marginTop: 4, padding: 8,
                      fontSize: 16, border: "1px solid #888", borderRadius: 4,
                      background: "transparent", color: "inherit",
                    }}
                  />
                </label>
              );
            })}
          </section>
        );
      })}
    </main>
  );
}