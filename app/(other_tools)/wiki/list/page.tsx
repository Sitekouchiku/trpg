"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

// テーブル名と列名（wiki_pages の列に合わせています）
const TABLE = "wiki_pages";
const COL = { title: "title", category: "category", created: "created_at", updated: "updated_at" };

type Article = { id: string; title: string; categories: string[]; created: string | null; updated: string | null };
type Mode = "exact" | "partial";
type Logic = "or" | "and";
type SortKey = "updated" | "created" | "title";
type Order = "desc" | "asc";

// ---- 絞り込みと並び替え（ここから） ----

// 比較用に正規化（全角半角・大文字小文字を同じ扱いにする）
const norm = (s: string) => s.normalize("NFKC").trim().toLowerCase();

// category列が「配列」「文字列」「カンマ区切り」のどれでも、配列にそろえる
function toCategories(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === "string") return v.split(/[,、，\n]/).map((s) => s.trim()).filter(Boolean);
  return [];
}

// 検索欄を単語に分ける（カンマ・読点・空白で区切る）
const toTerms = (q: string) => q.split(/[,、，\s]+/).map(norm).filter(Boolean);

// 単語が空なら全件。exact=完全一致 / partial=部分一致、or=どれか / and=すべて
function matches(categories: string[], terms: string[], mode: Mode, logic: Logic) {
  if (terms.length === 0) return true;
  const cats = categories.map(norm);
  const hit = (t: string) => cats.some((c) => (mode === "exact" ? c === t : c.includes(t)));
  return logic === "and" ? terms.every(hit) : terms.some(hit);
}

const time = (s: string | null) => (s ? new Date(s).getTime() || 0 : 0);

function sortArticles(list: Article[], key: SortKey, order: Order) {
  const sign = order === "asc" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (key === "title") return sign * a.title.localeCompare(b.title, "ja");
    // 更新日が空の記事は、作成日で代用する
    const ta = key === "updated" ? time(a.updated ?? a.created) : time(a.created);
    const tb = key === "updated" ? time(b.updated ?? b.created) : time(b.created);
    return sign * (ta - tb);
  });
}

// ---- 絞り込みと並び替え（ここまで） ----

const fmt = (s: string | null) => (s ? new Date(s).toLocaleDateString("ja-JP") : "-");
const field = { padding: 6, border: "1px solid #888", borderRadius: 4, background: "transparent", color: "inherit", fontSize: 14 } as const;

export default function WikiList() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [mode, setMode] = useState<Mode>("exact");
  const [logic, setLogic] = useState<Logic>("or");
  const [sortKey, setSortKey] = useState<SortKey>("created");
  const [hasUpdated, setHasUpdated] = useState(false); // updated_at 列があるときだけ「更新日」を使える
  const [order, setOrder] = useState<Order>("desc");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from(TABLE).select("*");
      if (error) {
        setError(error.message);
      } else {
        const rows = (data ?? []) as Record<string, unknown>[];
        const withUpdated = rows.some((row) => COL.updated in row);
        setHasUpdated(withUpdated);
        if (withUpdated) setSortKey("updated");
        setArticles(
          rows.map((row) => ({
            id: String(row.id ?? row[COL.title]),
            title: String(row[COL.title] ?? ""),
            categories: toCategories(row[COL.category]),
            created: (row[COL.created] as string | null) ?? null,
            updated: (row[COL.updated] as string | null) ?? null,
          }))
        );
      }
      setLoading(false);
    })();
  }, []);

  const shown = useMemo(
    () => sortArticles(articles.filter((a) => matches(a.categories, toTerms(q), mode, logic)), sortKey, order),
    [articles, q, mode, logic, sortKey, order]
  );

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>記事一覧（カテゴリで絞り込み）</h1>
        <span style={{ display: "flex", gap: 16 }}>
          <Link href="/wiki" style={{ textDecoration: "underline" }}>← Wikiトップ</Link>
          <Link href="/wiki/new" style={{ textDecoration: "underline" }}>新規作成</Link>
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0" }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="カテゴリで絞り込み（空欄なら全件。複数はカンマか空白で区切る）"
          style={{ ...field, flex: "1 1 100%" }}
        />
        <select value={mode} onChange={(e) => setMode(e.target.value as Mode)} style={field} aria-label="一致の方法">
          <option value="exact">完全一致</option>
          <option value="partial">部分一致</option>
        </select>
        <select value={logic} onChange={(e) => setLogic(e.target.value as Logic)} style={field} aria-label="複数指定の条件">
          <option value="or">OR（どれか）</option>
          <option value="and">AND（すべて）</option>
        </select>
        <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} style={field} aria-label="並び替え">
          <option value="updated" disabled={!hasUpdated}>
            {hasUpdated ? "更新日" : "更新日（updated_at 列がありません）"}
          </option>
          <option value="created">作成日</option>
          <option value="title">名前順</option>
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value as Order)} style={field} aria-label="昇順・降順">
          <option value="desc">降順（新しい順・ん→あ）</option>
          <option value="asc">昇順（古い順・あ→ん）</option>
        </select>
      </div>

      {loading && <p>読み込み中…</p>}
      {error && <p style={{ color: "#c00" }}>読み込みに失敗しました：{error}</p>}
      {!loading && !error && <p style={{ fontSize: 14, marginBottom: 8 }}>{shown.length}件</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {shown.map((a) => (
          <li key={a.id} style={{ borderTop: "1px solid #888", padding: "10px 0" }}>
            <Link href={`/wiki/${encodeURIComponent(a.title)}`} style={{ fontSize: 18, fontWeight: 700, textDecoration: "underline" }}>
              {a.title}
            </Link>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
              {a.categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setQ(c); setMode("exact"); }}
                  style={{ ...field, padding: "0 8px", fontSize: 12, cursor: "pointer" }}
                  title="このカテゴリで絞り込む"
                >
                  {c}
                </button>
              ))}
            </div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              {hasUpdated && <>更新 {fmt(a.updated ?? a.created)}　</>}作成 {fmt(a.created)}
            </div>
          </li>
        ))}
        {!loading && !error && shown.length === 0 && <li>該当する記事がありません。</li>}
      </ul>
    </main>
  );
}