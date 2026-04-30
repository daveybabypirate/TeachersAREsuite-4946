import { useState } from "react";
import { useStore } from "../store";
import { Plus, ClipboardList, X, ChevronDown, ChevronUp } from "lucide-react";
import { Gradebadge, ScoreBar, StatusBadge } from "../components/ui/GradeBadge";
import { Link } from "wouter";

export default function Assignments() {
  const classrooms = useStore((s) => s.classrooms);
  const assignments = useStore((s) => s.assignments);
  const addAssignment = useStore((s) => s.addAssignment);

  const [showCreate, setShowCreate] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterClass, setFilterClass] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const [form, setForm] = useState({
    classroomId: "",
    title: "",
    question: "",
    answerKey: "",
    rubric: "",
    dueDate: "",
  });

  function handleCreate() {
    if (!form.classroomId || !form.title || !form.question) return;
    addAssignment({
      classroomId: form.classroomId,
      title: form.title,
      question: form.question,
      answerKey: form.answerKey,
      rubric: form.rubric || form.answerKey,
      dueDate: form.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      gradedResponses: [],
      status: "active",
    });
    setForm({ classroomId: "", title: "", question: "", answerKey: "", rubric: "", dueDate: "" });
    setShowCreate(false);
  }

  const filtered = assignments.filter((a) => {
    if (filterClass !== "all" && a.classroomId !== filterClass) return false;
    if (filterStatus !== "all" && a.status !== filterStatus) return false;
    return true;
  });

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
        <div>
          <h1 className="font-display gradient-text" style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "0.04em", marginBottom: "4px" }}>
            ASSIGNMENTS
          </h1>
          <p style={{ color: "oklch(0.50 0.04 230)", fontSize: "14px" }}>
            {assignments.length} total · {assignments.filter((a) => a.status === "graded").length} graded · {assignments.filter((a) => a.status === "active").length} active
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", background: "linear-gradient(135deg, oklch(0.55 0.22 250), oklch(0.62 0.20 195))", border: "none", borderRadius: "7px", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
        >
          <Plus size={15} /> New Assignment
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} style={selectStyle}>
          <option value="all">All Classrooms</option>
          {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={selectStyle}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="graded">Graded</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Create Form */}
      {showCreate && (
        <div style={{ background: "var(--card)", border: "1px solid oklch(0.28 0.06 250)", borderRadius: "10px", padding: "20px", marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 700, color: "oklch(0.80 0.06 230)" }}>New Assignment</h2>
            <button onClick={() => setShowCreate(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "oklch(0.50 0.04 230)" }}><X size={18} /></button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px", marginBottom: "14px" }}>
            <div>
              <label style={labelStyle}>Classroom *</label>
              <select value={form.classroomId} onChange={(e) => setForm({ ...form, classroomId: e.target.value })} style={selectStyle}>
                <option value="">Select...</option>
                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Title *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Assignment title" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle}>Question / Prompt *</label>
            <textarea value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="Enter the assignment question or prompt..." rows={3} style={textareaStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "16px" }}>
            <div>
              <label style={labelStyle}>Answer Key</label>
              <textarea value={form.answerKey} onChange={(e) => setForm({ ...form, answerKey: e.target.value })} placeholder="Expected answer for AI grading..." rows={4} style={textareaStyle} />
            </div>
            <div>
              <label style={labelStyle}>Rubric (optional)</label>
              <textarea value={form.rubric} onChange={(e) => setForm({ ...form, rubric: e.target.value })} placeholder="Grading rubric or point breakdown..." rows={4} style={textareaStyle} />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
            <button onClick={() => setShowCreate(false)} style={cancelBtnStyle}>Cancel</button>
            <button onClick={handleCreate} disabled={!form.classroomId || !form.title || !form.question} style={{ ...primaryBtnStyle, opacity: (!form.classroomId || !form.title || !form.question) ? 0.6 : 1 }}>
              Create Assignment
            </button>
          </div>
        </div>
      )}

      {/* Assignment List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "oklch(0.40 0.04 230)" }}>
            <ClipboardList size={40} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
            <p>No assignments match the current filter</p>
          </div>
        ) : (
          filtered.map((asgn) => {
            const cls = classrooms.find((c) => c.id === asgn.classroomId);
            const isExpanded = expandedId === asgn.id;
            const avg = asgn.gradedResponses.length
              ? Math.round(asgn.gradedResponses.reduce((a, r) => a + r.score, 0) / asgn.gradedResponses.length)
              : null;
            const gradeDistribution = asgn.gradedResponses.reduce((acc, r) => {
              acc[r.letterGrade] = (acc[r.letterGrade] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);

            return (
              <div key={asgn.id} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", overflow: "hidden" }} className="glow-blue">
                <div
                  style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: "14px" }}
                  onClick={() => setExpandedId(isExpanded ? null : asgn.id)}
                >
                  <div style={{ width: "38px", height: "38px", borderRadius: "8px", background: "oklch(0.15 0.05 145 / 0.3)", border: "1px solid oklch(0.28 0.08 145)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <ClipboardList size={18} color="oklch(0.65 0.18 145)" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "oklch(0.88 0.04 230)" }}>{asgn.title}</span>
                      <StatusBadge status={asgn.status} />
                    </div>
                    <div style={{ fontSize: "12px", color: "oklch(0.48 0.04 230)" }}>
                      {cls?.name ?? "Unknown"} · Due {asgn.dueDate} · {asgn.gradedResponses.length} graded
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    {avg !== null && (
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "18px", fontWeight: 700, color: avg >= 80 ? "oklch(0.68 0.20 145)" : avg >= 65 ? "oklch(0.75 0.18 60)" : "oklch(0.65 0.22 15)", fontFamily: "var(--font-mono)" }}>{avg}%</div>
                        <div style={{ fontSize: "10px", color: "oklch(0.42 0.04 230)" }}>class avg</div>
                      </div>
                    )}
                    {asgn.status !== "graded" && (
                      <Link href="/import-grade">
                        <button
                          onClick={(e) => e.stopPropagation()}
                          style={{ padding: "6px 12px", background: "oklch(0.16 0.04 250)", border: "1px solid oklch(0.30 0.08 250)", borderRadius: "6px", color: "oklch(0.65 0.18 250)", fontSize: "11px", fontWeight: 600, cursor: "pointer" }}
                        >
                          Grade →
                        </button>
                      </Link>
                    )}
                    {isExpanded ? <ChevronUp size={16} color="oklch(0.50 0.04 230)" /> : <ChevronDown size={16} color="oklch(0.50 0.04 230)" />}
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ borderTop: "1px solid var(--border)", padding: "16px 20px" }}>
                    <div style={{ marginBottom: "14px" }}>
                      <div style={{ fontSize: "11px", fontWeight: 700, color: "oklch(0.50 0.04 230)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>Question</div>
                      <div style={{ fontSize: "13px", color: "oklch(0.75 0.04 230)", lineHeight: 1.6, background: "oklch(0.11 0.018 250)", padding: "10px 14px", borderRadius: "6px" }}>{asgn.question}</div>
                    </div>

                    {asgn.gradedResponses.length > 0 && (
                      <>
                        <div style={{ fontSize: "11px", fontWeight: 700, color: "oklch(0.50 0.04 230)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "12px", display: "flex", alignItems: "center", gap: "12px" }}>
                          Grade Distribution
                          <div style={{ display: "flex", gap: "6px" }}>
                            {Object.entries(gradeDistribution).sort().map(([g, n]) => (
                              <Gradebadge key={g} grade={g} score={n as number} />
                            ))}
                          </div>
                        </div>

                        <div style={{ overflowX: "auto" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                            <thead>
                              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                                {["Student", "Score", "Grade", "Feedback"].map((h) => (
                                  <th key={h} style={{ textAlign: "left", padding: "8px 10px", fontSize: "10px", fontWeight: 700, color: "oklch(0.50 0.04 230)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {asgn.gradedResponses.map((r) => (
                                <tr key={r.studentId} style={{ borderBottom: "1px solid oklch(0.15 0.02 250)" }}>
                                  <td style={{ padding: "8px 10px", color: "oklch(0.82 0.04 230)", fontWeight: 500 }}>{r.studentName}</td>
                                  <td style={{ padding: "8px 10px" }}><ScoreBar score={r.score} /></td>
                                  <td style={{ padding: "8px 10px" }}><Gradebadge grade={r.letterGrade} /></td>
                                  <td style={{ padding: "8px 10px", color: "oklch(0.58 0.04 230)", fontSize: "12px", maxWidth: "300px" }}>{r.feedback}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: "11px", fontWeight: 600, color: "oklch(0.55 0.04 230)", marginBottom: "5px", textTransform: "uppercase", letterSpacing: "0.06em" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "8px 12px", background: "oklch(0.11 0.018 250)", border: "1px solid oklch(0.22 0.03 250)", borderRadius: "6px", color: "oklch(0.88 0.03 230)", fontSize: "13px", outline: "none" };
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: "pointer", minWidth: "160px" };
const textareaStyle: React.CSSProperties = { ...inputStyle, resize: "vertical", fontFamily: "inherit", lineHeight: 1.6 };
const primaryBtnStyle: React.CSSProperties = { padding: "8px 18px", background: "linear-gradient(135deg, oklch(0.55 0.22 250), oklch(0.62 0.20 195))", border: "none", borderRadius: "6px", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer" };
const cancelBtnStyle: React.CSSProperties = { padding: "8px 16px", background: "transparent", border: "1px solid oklch(0.24 0.03 250)", borderRadius: "6px", color: "oklch(0.55 0.04 230)", fontSize: "13px", cursor: "pointer" };
