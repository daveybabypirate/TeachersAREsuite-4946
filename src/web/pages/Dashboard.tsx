import { useStore } from "../store";
import { Link } from "wouter";
import { Users, BookOpen, ClipboardList, TrendingUp, ArrowRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Gradebadge, ScoreBar, StatusBadge } from "../components/ui/GradeBadge";

export default function Dashboard() {
  const classrooms = useStore((s) => s.classrooms);
  const lessons = useStore((s) => s.lessons);
  const assignments = useStore((s) => s.assignments);

  const totalStudents = classrooms.reduce((a, c) => a + c.students.length, 0);
  const gradedAssignments = assignments.filter((a) => a.status === "graded");
  const activeAssignments = assignments.filter((a) => a.status === "active");

  const allResponses = gradedAssignments.flatMap((a) => a.gradedResponses);
  const avgScore = allResponses.length
    ? Math.round(allResponses.reduce((a, r) => a + r.score, 0) / allResponses.length)
    : 0;

  const recentActivity = [...gradedAssignments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  // Per-classroom stats
  const classStats = classrooms.map((cls) => {
    const clsAssignments = gradedAssignments.filter((a) => a.classroomId === cls.id);
    const clsResponses = clsAssignments.flatMap((a) => a.gradedResponses);
    const avg = clsResponses.length
      ? Math.round(clsResponses.reduce((a, r) => a + r.score, 0) / clsResponses.length)
      : null;
    return { ...cls, avg, responseCount: clsResponses.length };
  });

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 className="font-display gradient-text" style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "0.04em", marginBottom: "6px" }}>
          COMMAND CENTER
        </h1>
        <p style={{ color: "oklch(0.50 0.04 230)", fontSize: "14px" }}>
          Overview of your teaching activity — Monday, April 27, 2026
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "28px" }}>
        {[
          { label: "Classrooms", value: classrooms.length, icon: Users, color: "oklch(0.60 0.22 250)", sub: `${totalStudents} total students` },
          { label: "Total Students", value: totalStudents, icon: Users, color: "oklch(0.68 0.20 195)", sub: `Across ${classrooms.length} classes` },
          { label: "Assignments", value: assignments.length, icon: ClipboardList, color: "oklch(0.70 0.20 145)", sub: `${activeAssignments.length} active` },
          { label: "Avg. Class Score", value: avgScore ? `${avgScore}%` : "—", icon: TrendingUp, color: "oklch(0.75 0.18 60)", sub: `${allResponses.length} responses graded` },
          { label: "Lessons Created", value: lessons.length, icon: BookOpen, color: "oklch(0.65 0.18 300)", sub: "Ready to assign" },
        ].map((s) => (
          <div key={s.label} className="stat-card card-hover">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "8px",
                  background: `${s.color.replace(")", " / 0.12)")
                    .replace("oklch(", "oklch(")}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `1px solid ${s.color.replace(")", " / 0.25)").replace("oklch(", "oklch(")}`,
                }}
              >
                <s.icon size={18} color={s.color} />
              </div>
            </div>
            <div className="font-display" style={{ fontSize: "28px", fontWeight: 700, color: s.color, marginBottom: "2px" }}>
              {s.value}
            </div>
            <div style={{ fontSize: "12px", fontWeight: 600, color: "oklch(0.75 0.05 230)", marginBottom: "2px" }}>{s.label}</div>
            <div style={{ fontSize: "11px", color: "oklch(0.42 0.04 230)" }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" }}>
        {/* Class Performance */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h2 style={{ fontSize: "13px", fontWeight: 700, color: "oklch(0.80 0.06 230)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Class Performance
            </h2>
            <Link href="/classrooms">
              <span style={{ fontSize: "11px", color: "oklch(0.60 0.18 250)", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                View all <ArrowRight size={12} />
              </span>
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {classStats.map((cls) => (
              <div key={cls.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "oklch(0.85 0.04 230)" }}>{cls.name}</div>
                    <div style={{ fontSize: "11px", color: "oklch(0.45 0.04 230)" }}>{cls.students.length} students · {cls.subject}</div>
                  </div>
                  {cls.avg !== null ? (
                    <Gradebadge
                      grade={cls.avg >= 90 ? "A" : cls.avg >= 80 ? "B" : cls.avg >= 70 ? "C" : cls.avg >= 60 ? "D" : "F"}
                      score={cls.avg}
                    />
                  ) : (
                    <span style={{ fontSize: "11px", color: "oklch(0.40 0.03 230)" }}>No data</span>
                  )}
                </div>
                {cls.avg !== null && <ScoreBar score={cls.avg} />}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h2 style={{ fontSize: "13px", fontWeight: 700, color: "oklch(0.80 0.06 230)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Recent Grading
            </h2>
            <Link href="/assignments">
              <span style={{ fontSize: "11px", color: "oklch(0.60 0.18 250)", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                View all <ArrowRight size={12} />
              </span>
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {recentActivity.map((a) => {
              const cls = classrooms.find((c) => c.id === a.classroomId);
              const avg = a.gradedResponses.length
                ? Math.round(a.gradedResponses.reduce((x, r) => x + r.score, 0) / a.gradedResponses.length)
                : null;
              return (
                <div
                  key={a.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 12px",
                    background: "oklch(0.11 0.018 250)",
                    borderRadius: "8px",
                    border: "1px solid oklch(0.18 0.022 250)",
                  }}
                >
                  <CheckCircle2 size={16} color="oklch(0.68 0.20 145)" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "oklch(0.82 0.04 230)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {a.title}
                    </div>
                    <div style={{ fontSize: "11px", color: "oklch(0.45 0.04 230)" }}>
                      {cls?.name} · {a.gradedResponses.length} responses
                    </div>
                  </div>
                  {avg !== null && (
                    <div style={{ fontSize: "13px", fontWeight: 700, color: avg >= 80 ? "oklch(0.68 0.20 145)" : avg >= 65 ? "oklch(0.75 0.18 60)" : "oklch(0.65 0.22 15)", fontFamily: "var(--font-mono)" }}>
                      {avg}%
                    </div>
                  )}
                </div>
              );
            })}
            {activeAssignments.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 12px",
                  background: "oklch(0.11 0.018 250)",
                  borderRadius: "8px",
                  border: "1px solid oklch(0.22 0.06 250)",
                }}
              >
                <Clock size={16} color="oklch(0.75 0.18 60)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "oklch(0.82 0.04 230)" }}>
                    {activeAssignments[0].title}
                  </div>
                  <div style={{ fontSize: "11px", color: "oklch(0.45 0.04 230)" }}>
                    Awaiting grading · Due {activeAssignments[0].dueDate}
                  </div>
                </div>
                <StatusBadge status="active" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px" }}>
        <h2 style={{ fontSize: "13px", fontWeight: 700, color: "oklch(0.80 0.06 230)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "16px" }}>
          Quick Actions — MVP Test Flow
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
          {[
            { label: "Create Classroom", href: "/classrooms", icon: Users, step: "01" },
            { label: "Generate Lesson", href: "/lessons", icon: BookOpen, step: "02" },
            { label: "Create Assignment", href: "/assignments", icon: ClipboardList, step: "03" },
            { label: "Import & Grade", href: "/import-grade", icon: AlertCircle, step: "04" },
            { label: "View Insights", href: "/insights", icon: TrendingUp, step: "05" },
          ].map((action) => (
            <Link key={action.href} href={action.href}>
              <div
                style={{
                  padding: "14px",
                  background: "oklch(0.11 0.018 250)",
                  border: "1px solid oklch(0.20 0.03 250)",
                  borderRadius: "8px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
                className="card-hover"
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <action.icon size={18} color="oklch(0.60 0.18 250)" />
                  <span className="font-mono-custom" style={{ fontSize: "10px", color: "oklch(0.38 0.04 230)" }}>Step {action.step}</span>
                </div>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "oklch(0.80 0.04 230)" }}>{action.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
