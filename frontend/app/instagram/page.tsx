import type { ReactNode } from "react";

export default function InstagramPage({ children }: { children?: ReactNode }) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#0b0e14]/85 text-[var(--ink)]">
      {/* Clear & blended forest background — active only on /instagram */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src="/forest-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-65 transition-opacity duration-500"
        />
        {/* Smooth dark blend so text and cards stay high-contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e14]/65 via-[#0b0e14]/55 to-[#0b0e14]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,#0b0e14_95%)]" />
      </div>

      {/* Instagram tab content sits above the blended background */}
      <div className="relative z-10">
        {children}
      </div>
    </section>
  );
}
