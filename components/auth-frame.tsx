import Link from "next/link";

/** Auth frame: dark rail panel + clean form area. */
export function AuthFrame({
  title, subtitle, children, footer,
}: {
  title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* rail panel */}
      <aside className="relative hidden flex-col justify-between bg-rail p-10 text-rail-foreground lg:flex">
        <Link href="/" className="flex items-baseline gap-1.5">
          <span className="text-lg font-semibold tracking-tight">H&amp;D</span>
          <span className="text-primary">·</span>
          <span className="text-lg font-semibold tracking-tight">Store</span>
        </Link>

        {/* swatch motif */}
        <div className="grid grid-cols-3 gap-3">
          {[
            "repeating-linear-gradient(45deg,#b9b4a8,#b9b4a8 6px,#b0ab9e 6px,#b0ab9e 12px)",
            "#3f5a66",
            "repeating-linear-gradient(0deg,#c98f3f,#c98f3f 9px,#bb7f32 9px,#bb7f32 18px)",
            "#7a4a2a", "linear-gradient(90deg,#9c7a4e,#8a6a40)", "linear-gradient(180deg,#9aa0a3,#7d8488)",
          ].map((bg, i) => (
            <div key={i} className="aspect-square rounded-lg border border-white/8" style={{ background: bg }} />
          ))}
        </div>

        <p className="max-w-sm text-[13px] leading-relaxed text-rail-muted">
          Track every unit across your projects — listed, reserved, sold.
        </p>
      </aside>

      {/* form area */}
      <main className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-baseline gap-1.5 lg:hidden">
            <span className="text-lg font-semibold tracking-tight">H&amp;D</span>
            <span className="text-primary">·</span>
            <span className="text-lg font-semibold tracking-tight">Store</span>
          </div>
          <h1 className="text-xl font-medium tracking-tight">{title}</h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 text-[13px] text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  );
}

export { Link };
