"use client";

import dynamic from "next/dynamic";

const ManifoldExplorer = dynamic(
  () => import("@/components/ManifoldExplorer").then((m) => m.ManifoldExplorer),
  { ssr: false }
);

export default function Home() {
  return <ManifoldExplorer />;
}
