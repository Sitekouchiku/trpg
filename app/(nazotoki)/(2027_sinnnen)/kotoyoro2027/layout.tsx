import type { ReactNode } from "react";
import Gate from "@/components/Gate";

export default function Layout({ children }: { children: ReactNode }) {
  return <Gate slug="kotoyoro2027">{children}</Gate>;
}