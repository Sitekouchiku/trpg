import { supabase } from "@/lib/supabase";

export type Mode = "auto" | "public" | "private";
export type Status = "public" | "scheduled" | "private";
export type Visibility = { slug: string; mode: Mode; publishAt: string }; // publishAt は ISO 形式の日時

// 公開設定を使うページ（フォルダ名）
export const SLUGS = ["nazo2027", "akeome2027", "kotoyoro2027"] as const;

// DB につながらないとき・設定の行がないときの既定値（日本時間 2027/1/1 17:00）
export const DEFAULT_PUBLISH_AT = "2027-01-01T17:00:00+09:00";

export const defaultVisibility = (slug: string): Visibility => ({
  slug,
  mode: "auto",
  publishAt: new Date(DEFAULT_PUBLISH_AT).toISOString(),
});

// 公開かどうかの判定。public/private は常に優先、auto は公開日時になったら公開
export function statusOf(v: Visibility, now: number = Date.now()): Status {
  if (v.mode === "public") return "public";
  if (v.mode === "private") return "private";
  return now >= new Date(v.publishAt).getTime() ? "public" : "scheduled";
}

const MODES: Mode[] = ["auto", "public", "private"];

export async function fetchVisibility(slug: string): Promise<Visibility> {
  try {
    const { data, error } = await supabase
      .from("page_visibility")
      .select("slug, mode, publish_at")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) return defaultVisibility(slug);
    const mode = MODES.includes(data.mode as Mode) ? (data.mode as Mode) : "auto";
    return { slug, mode, publishAt: new Date(data.publish_at).toISOString() };
  } catch {
    return defaultVisibility(slug);
  }
}

// ブラウザの datetime-local 欄（日本時間）⇔ ISO 形式
export const toJstInput = (iso: string) =>
  new Date(iso).toLocaleString("sv-SE", { timeZone: "Asia/Tokyo" }).replace(" ", "T").slice(0, 16);
export const fromJstInput = (v: string) => new Date(`${v}:00+09:00`).toISOString();

export const formatJst = (iso: string) =>
  new Date(iso).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });