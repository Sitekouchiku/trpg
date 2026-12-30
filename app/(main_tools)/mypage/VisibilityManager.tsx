"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  SLUGS, defaultVisibility, formatJst, fromJstInput, statusOf, toJstInput,
  type Mode, type Status, type Visibility,
} from "@/lib/visibility";

const MODE_LABEL: Record<Mode, string> = {
  auto: "自動（公開日時になったら公開）",
  public: "常に公開",
  private: "常に非公開",
};
const STATUS_LABEL: Record<Status, string> = { public: "公開中", scheduled: "公開前（予定）", private: "非公開" };

type Row = { saved: Visibility; mode: Mode; input: string };

const toRow = (v: Visibility): Row => ({ saved: v, mode: v.mode, input: toJstInput(v.publishAt) });

export default function VisibilityManager() {
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [loading, setLoading] = useState(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.from("page_visibility").select("slug, mode, publish_at");
      if (error) setMessage("公開設定の取得に失敗しました: " + error.message);
      const next: Record<string, Row> = {};
      for (const slug of SLUGS) {
        const hit = ((data ?? []) as { slug: string; mode: string; publish_at: string }[]).find((r) => r.slug === slug);
        next[slug] = toRow(
          hit ? { slug, mode: hit.mode as Mode, publishAt: new Date(hit.publish_at).toISOString() } : defaultVisibility(slug)
        );
      }
      setRows(next);
      setLoading(false);
    })();
  }, []);

  const change = (slug: string, patch: Partial<Row>) =>
    setRows((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));

  const save = async (slug: string) => {
    const row = rows[slug];
    if (!row.input) {
      setMessage("公開日時を入力してください。");
      return;
    }
    setSavingSlug(slug);
    setMessage(null);
    const publishAt = fromJstInput(row.input);
    const { error } = await supabase.rpc("set_page_visibility", {
      p_slug: slug,
      p_mode: row.mode,
      p_publish_at: publishAt,
    });
    if (error) setMessage("保存に失敗しました: " + error.message);
    else {
      setRows((prev) => ({ ...prev, [slug]: toRow({ slug, mode: row.mode, publishAt }) }));
      setMessage("保存しました。");
    }
    setSavingSlug(null);
  };

  if (loading) return <p>読み込み中...</p>;

  return (
    <div>
      {message && <p style={{ color: message === "保存しました。" ? "green" : "crimson" }}>{message}</p>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {SLUGS.map((slug) => {
          const row = rows[slug];
          const status = statusOf(row.saved);
          const dirty = row.mode !== row.saved.mode || row.input !== toJstInput(row.saved.publishAt);
          return (
            <li key={slug} style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
                <strong>/{slug}</strong>
                <span style={{ fontSize: "0.85rem" }}>
                  {STATUS_LABEL[status]}
                  {status === "scheduled" && `（${formatJst(row.saved.publishAt)}に公開）`}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                <select value={row.mode} onChange={(e) => change(slug, { mode: e.target.value as Mode })}>
                  {(Object.keys(MODE_LABEL) as Mode[]).map((m) => (
                    <option key={m} value={m}>{MODE_LABEL[m]}</option>
                  ))}
                </select>
                <label style={{ fontSize: "0.85rem" }}>
                  公開日時（日本時間）
                  <input
                    type="datetime-local"
                    value={row.input}
                    onChange={(e) => change(slug, { input: e.target.value })}
                    style={{ marginLeft: 6 }}
                  />
                </label>
                <button
                  onClick={() => save(slug)}
                  disabled={!dirty || savingSlug === slug}
                  style={{ padding: "6px 12px", cursor: dirty ? "pointer" : "default" }}
                >
                  {savingSlug === slug ? "保存中..." : "保存"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}