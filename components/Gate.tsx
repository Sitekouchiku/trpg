import type { ReactNode } from "react";
import { connection } from "next/server";
import { fetchVisibility, formatJst, statusOf } from "@/lib/visibility";

// 公開前（または非公開）のあいだは、中身の代わりに案内を出す。
// 表示のたびに判定するので、ビルド時に固定されません。
export default async function Gate({ slug, children }: { slug: string; children: ReactNode }) {
  await connection();
  const v = await fetchVisibility(slug);
  const status = statusOf(v);
  if (status === "public") return <>{children}</>;

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "64px 16px", textAlign: "center" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>まだ公開されていません</h1>
      <p>{status === "scheduled" ? `公開予定：${formatJst(v.publishAt)}` : "現在は非公開です。"}</p>
    </main>
  );
}