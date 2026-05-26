"use client";

export function Header() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;

  return (
    <header className="px-8 py-4 hairline-bottom">
      <div className="max-w-6xl mx-auto flex items-baseline justify-between">
        <h1 className="text-lg font-semibold tracking-tight text-ink">
          NEURAL MANIFOLD EXPLORER
        </h1>
        <div className="text-sm font-mono text-ink-soft">
          Rev. A · {dateStr} · Drawing №05
        </div>
      </div>
    </header>
  );
}
