export function Gradebadge({ grade, score }: { grade: string; score?: number }) {
  const colors: Record<string, { bg: string; color: string; border: string }> = {
    A: { bg: "oklch(0.15 0.05 145)", color: "oklch(0.70 0.20 145)", border: "oklch(0.25 0.08 145)" },
    B: { bg: "oklch(0.15 0.05 250)", color: "oklch(0.70 0.18 250)", border: "oklch(0.25 0.08 250)" },
    C: { bg: "oklch(0.15 0.05 60)", color: "oklch(0.75 0.18 60)", border: "oklch(0.25 0.08 60)" },
    D: { bg: "oklch(0.15 0.05 30)", color: "oklch(0.70 0.18 30)", border: "oklch(0.25 0.08 30)" },
    F: { bg: "oklch(0.15 0.05 15)", color: "oklch(0.65 0.22 15)", border: "oklch(0.25 0.08 15)" },
  };
  const c = colors[grade] ?? colors["C"];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "2px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: 700,
        fontFamily: "var(--font-mono)",
        background: c.bg,
        color: c.color,
        border: `1px solid ${c.border}`,
        whiteSpace: "nowrap",
      }}
    >
      {grade}
      {score !== undefined && <span style={{ opacity: 0.8, fontWeight: 400 }}> · {score}</span>}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string; border: string }> = {
    graded: { label: "Graded", bg: "oklch(0.14 0.05 145)", color: "oklch(0.68 0.20 145)", border: "oklch(0.24 0.08 145)" },
    active: { label: "Active", bg: "oklch(0.14 0.05 250)", color: "oklch(0.68 0.20 250)", border: "oklch(0.24 0.08 250)" },
    draft: { label: "Draft", bg: "oklch(0.14 0.03 250)", color: "oklch(0.50 0.06 250)", border: "oklch(0.22 0.04 250)" },
  };
  const c = map[status] ?? map["draft"];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "2px 10px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: 600,
        background: c.bg,
        color: c.color,
        border: `1px solid ${c.border}`,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
      }}
    >
      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: c.color, display: "inline-block" }} />
      {c.label}
    </span>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 85 ? "oklch(0.70 0.20 145)" :
    score >= 70 ? "oklch(0.75 0.18 250)" :
    score >= 60 ? "oklch(0.75 0.18 60)" :
    "oklch(0.65 0.22 15)";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: "120px" }}>
      <div style={{ flex: 1, height: "6px", borderRadius: "3px", background: "oklch(0.18 0.02 250)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${score}%`, background: color, borderRadius: "3px", transition: "width 0.5s ease" }} />
      </div>
      <span style={{ fontSize: "12px", fontWeight: 600, color, fontFamily: "var(--font-mono)", minWidth: "28px" }}>{score}</span>
    </div>
  );
}
