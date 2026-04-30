import { useState } from "react";
import { useStore } from "../store";
import type { GradedResponse } from "../store";
import { parseBulkAnswers, simulateGrade } from "../lib/grading";
import { Upload, Zap, CheckCircle2, AlertTriangle, Save, Edit3, X } from "lucide-react";
import { Gradebadge, ScoreBar } from "../components/ui/GradeBadge";

type Step = "select" | "parse" | "grade" | "review" | "saved";

export default function ImportGrade() {
  const classrooms = useStore((s) => s.classrooms);
  const assignments = useStore((s) => s.assignments);
  const saveGradedResponses = useStore((s) => s.saveGradedResponses);
  const updateGrade = useStore((s) => s.updateGrade);

  const [step, setStep] = useState<Step>("select");
  const [selectedClassroomId, setSelectedClassroomId] = useState("");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [grading, setGrading] = useState(false);
  const [gradingProgress, setGradingProgress] = useState(0);

  const [parsed, setParsed] = useState<{
    matched: Array<{ student: { id: string; name: string }; answer: string }>;
    unmatched: Array<{ name: string; answer: string }>;
  } | null>(null);

  const [gradedResults, setGradedResults] = useState<GradedResponse[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState("");
  const [editFeedback, setEditFeedback] = useState("");

  const selectedClassroom = classrooms.find((c) => c.id === selectedClassroomId);
  const classroomAssignments = assignments.filter(
    (a) => a.classroomId === selectedClassroomId && a.status !== "graded"
  );
  const selectedAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  function handleParse() {
    if (!selectedClassroom || !bulkText.trim()) return;
    const result = parseBulkAnswers(bulkText, selectedClassroom.students);
    setParsed(result);
    setStep("parse");
  }

  function handleGrade() {
    if (!parsed || !selectedAssignment) return;
    setGrading(true);
    setStep("grade");
    setGradingProgress(0);

    const total = parsed.matched.length;
    const results: GradedResponse[] = [];

    parsed.matched.forEach((item, i) => {
      setTimeout(() => {
        const result = simulateGrade({
          studentId: item.student.id,
          studentName: item.student.name,
          answer: item.answer,
          answerKey: selectedAssignment.answerKey,
          rubric: selectedAssignment.rubric,
          subject: selectedClassroom?.subject,
        });
        results.push(result);
        setGradingProgress(Math.round(((i + 1) / total) * 100));
        if (i === total - 1) {
          // Sort by score descending
          results.sort((a, b) => b.score - a.score);
          setGradedResults([...results]);
          setGrading(false);
          setStep("review");
        }
      }, 200 * (i + 1));
    });
  }

  function handleSave() {
    saveGradedResponses(selectedAssignmentId, gradedResults);
    setStep("saved");
  }

  function startEdit(studentId: string) {
    const r = gradedResults.find((r) => r.studentId === studentId);
    if (!r) return;
    setEditingId(studentId);
    setEditScore(String(r.score));
    setEditFeedback(r.feedback);
  }

  function saveEdit(studentId: string) {
    const score = Math.max(0, Math.min(100, parseInt(editScore) || 0));
    const letterGrade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
    setGradedResults((prev) =>
      prev.map((r) =>
        r.studentId === studentId ? { ...r, score, letterGrade, feedback: editFeedback, manuallyAdjusted: true } : r
      )
    );
    setEditingId(null);
  }

  const sampleText = selectedClassroom
    ? selectedClassroom.students
        .slice(0, 3)
        .map((s) => `${s.name}:\nSample answer text for ${s.name} goes here. This is where the student's response would be typed or pasted.`)
        .join("\n\n")
    : "";

  const avg = gradedResults.length
    ? Math.round(gradedResults.reduce((a, r) => a + r.score, 0) / gradedResults.length)
    : 0;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 className="font-display gradient-text" style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "0.04em", marginBottom: "4px" }}>
          IMPORT & GRADE
        </h1>
        <p style={{ color: "oklch(0.50 0.04 230)", fontSize: "14px" }}>
          Paste bulk student answers · Auto-parse · AI grade all responses
        </p>
      </div>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: "0", marginBottom: "28px", background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", overflow: "hidden" }}>
        {[
          { key: "select", label: "01 · Select", desc: "Classroom & Assignment" },
          { key: "parse", label: "02 · Parse", desc: "Review answers" },
          { key: "grade", label: "03 · Grade", desc: "AI scoring" },
          { key: "review", label: "04 · Review", desc: "Adjust & save" },
        ].map((s, i) => {
          const steps = ["select", "parse", "grade", "review", "saved"];
          const currentIdx = steps.indexOf(step);
          const stepIdx = steps.indexOf(s.key);
          const isDone = currentIdx > stepIdx;
          const isCurrent = currentIdx === stepIdx;

          return (
            <div
              key={s.key}
              style={{
                flex: 1,
                padding: "12px 16px",
                background: isCurrent ? "oklch(0.15 0.04 250)" : isDone ? "oklch(0.13 0.03 145)" : "transparent",
                borderRight: i < 3 ? "1px solid var(--border)" : undefined,
                borderBottom: isCurrent ? "2px solid oklch(0.60 0.22 250)" : isDone ? "2px solid oklch(0.60 0.20 145)" : "2px solid transparent",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: isCurrent ? "oklch(0.70 0.18 250)" : isDone ? "oklch(0.65 0.18 145)" : "oklch(0.40 0.04 230)", fontFamily: "var(--font-mono)", marginBottom: "2px" }}>
                {isDone ? "✓ " : ""}{s.label}
              </div>
              <div style={{ fontSize: "11px", color: isCurrent ? "oklch(0.60 0.08 230)" : "oklch(0.38 0.04 230)" }}>{s.desc}</div>
            </div>
          );
        })}
      </div>

      {/* Step 1: Select */}
      {(step === "select" || step === "saved") && (
        <div>
          {step === "saved" && (
            <div style={{ marginBottom: "20px", padding: "16px 20px", background: "oklch(0.13 0.05 145)", border: "1px solid oklch(0.30 0.10 145)", borderRadius: "10px", display: "flex", alignItems: "center", gap: "12px" }}>
              <CheckCircle2 size={20} color="oklch(0.68 0.20 145)" />
              <div>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "oklch(0.70 0.20 145)", marginBottom: "2px" }}>
                  {gradedResults.length} responses saved successfully!
                </div>
                <div style={{ fontSize: "12px", color: "oklch(0.55 0.10 145)" }}>
                  Class average: {avg}% · View full results in Assignments or Insights
                </div>
              </div>
              <button
                onClick={() => {
                  setStep("select");
                  setSelectedClassroomId("");
                  setSelectedAssignmentId("");
                  setBulkText("");
                  setParsed(null);
                  setGradedResults([]);
                  setGradingProgress(0);
                }}
                style={{ marginLeft: "auto", padding: "6px 14px", background: "oklch(0.20 0.05 145)", border: "1px solid oklch(0.35 0.10 145)", borderRadius: "6px", color: "oklch(0.70 0.20 145)", fontSize: "12px", cursor: "pointer" }}
              >
                Grade Another
              </button>
            </div>
          )}

          <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px", marginBottom: "20px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 700, color: "oklch(0.80 0.06 230)", marginBottom: "16px" }}>Step 1 — Select Classroom & Assignment</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
              <div>
                <label style={labelStyle}>Classroom</label>
                <select
                  value={selectedClassroomId}
                  onChange={(e) => { setSelectedClassroomId(e.target.value); setSelectedAssignmentId(""); }}
                  style={selectStyle}
                >
                  <option value="">Select classroom...</option>
                  {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Assignment</label>
                <select
                  value={selectedAssignmentId}
                  onChange={(e) => setSelectedAssignmentId(e.target.value)}
                  style={{ ...selectStyle, opacity: !selectedClassroomId ? 0.5 : 1 }}
                  disabled={!selectedClassroomId}
                >
                  <option value="">Select assignment...</option>
                  {classroomAssignments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
                {selectedClassroomId && classroomAssignments.length === 0 && (
                  <p style={{ fontSize: "11px", color: "oklch(0.60 0.18 60)", marginTop: "4px" }}>
                    No active assignments. All assignments for this class are already graded.
                  </p>
                )}
              </div>
            </div>

            {selectedAssignment && (
              <div style={{ marginBottom: "14px", padding: "12px 14px", background: "oklch(0.12 0.03 250)", border: "1px solid oklch(0.22 0.05 250)", borderRadius: "8px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "oklch(0.55 0.10 250)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>Assignment Preview</div>
                <div style={{ fontSize: "13px", color: "oklch(0.75 0.04 230)", marginBottom: "8px" }}>{selectedAssignment.question}</div>
                {selectedAssignment.answerKey && (
                  <details style={{ cursor: "pointer" }}>
                    <summary style={{ fontSize: "11px", color: "oklch(0.50 0.06 250)", userSelect: "none" }}>View Answer Key</summary>
                    <pre style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "oklch(0.58 0.04 230)", whiteSpace: "pre-wrap", marginTop: "6px", lineHeight: 1.6 }}>{selectedAssignment.answerKey}</pre>
                  </details>
                )}
              </div>
            )}
          </div>

          <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
              <div>
                <h2 style={{ fontSize: "14px", fontWeight: 700, color: "oklch(0.80 0.06 230)", marginBottom: "4px" }}>Step 2 — Paste Student Answers</h2>
                <p style={{ fontSize: "12px", color: "oklch(0.48 0.04 230)" }}>
                  Format: <code style={{ fontFamily: "var(--font-mono)", background: "oklch(0.14 0.02 250)", padding: "1px 5px", borderRadius: "3px" }}>Student Name:</code> on one line, answer below. Repeat for each student.
                </p>
              </div>
              {selectedClassroom && (
                <button
                  onClick={() => setBulkText(sampleText)}
                  style={{ fontSize: "11px", color: "oklch(0.60 0.16 195)", background: "oklch(0.13 0.04 195)", border: "1px solid oklch(0.25 0.08 195)", padding: "5px 10px", borderRadius: "5px", cursor: "pointer" }}
                >
                  Load Sample
                </button>
              )}
            </div>

            <div style={{ marginBottom: "8px", padding: "10px 14px", background: "oklch(0.12 0.03 250)", border: "1px solid oklch(0.20 0.04 250)", borderRadius: "6px", fontSize: "12px", color: "oklch(0.58 0.08 250)", fontFamily: "var(--font-mono)" }}>
              <div>Aaliyah Johnson:</div>
              <div style={{ color: "oklch(0.50 0.04 230)", paddingLeft: "16px" }}>Mitosis is used in skin cells because...</div>
              <div style={{ marginTop: "4px" }}>Brandon Lee:</div>
              <div style={{ color: "oklch(0.50 0.04 230)", paddingLeft: "16px" }}>Skin cells divide to...</div>
            </div>

            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Paste all student answers here...\n\nAaliyah Johnson:\nSkin cells use mitosis because they need identical copies...\n\nBrandon Lee:\nMitosis keeps the chromosome number the same..."}
              rows={12}
              style={{ ...textareaStyle, width: "100%" }}
            />

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "12px" }}>
              <button
                onClick={handleParse}
                disabled={!selectedClassroomId || !selectedAssignmentId || !bulkText.trim()}
                style={{
                  ...primaryBtnStyle,
                  opacity: (!selectedClassroomId || !selectedAssignmentId || !bulkText.trim()) ? 0.5 : 1,
                  display: "flex", alignItems: "center", gap: "6px",
                }}
              >
                <Upload size={14} /> Parse Answers
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Review parsed */}
      {step === "parse" && parsed && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
            {/* Matched */}
            <div style={{ background: "var(--card)", border: "1px solid oklch(0.25 0.08 145)", borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <CheckCircle2 size={16} color="oklch(0.68 0.20 145)" />
                <h3 style={{ fontSize: "13px", fontWeight: 700, color: "oklch(0.68 0.20 145)" }}>
                  Matched — {parsed.matched.length} students
                </h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "320px", overflowY: "auto" }}>
                {parsed.matched.map((item) => (
                  <div key={item.student.id} style={{ padding: "10px 12px", background: "oklch(0.11 0.018 250)", border: "1px solid oklch(0.20 0.03 250)", borderRadius: "6px" }}>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "oklch(0.80 0.04 230)", marginBottom: "4px" }}>{item.student.name}</div>
                    <div style={{ fontSize: "11px", color: "oklch(0.52 0.04 230)", fontFamily: "var(--font-mono)", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {item.answer}
                    </div>
                  </div>
                ))}
                {parsed.matched.length === 0 && (
                  <div style={{ fontSize: "13px", color: "oklch(0.45 0.04 230)", textAlign: "center", padding: "20px" }}>No matches found</div>
                )}
              </div>
            </div>

            {/* Unmatched */}
            <div style={{ background: "var(--card)", border: `1px solid ${parsed.unmatched.length > 0 ? "oklch(0.30 0.12 60)" : "var(--border)"}`, borderRadius: "10px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <AlertTriangle size={16} color={parsed.unmatched.length > 0 ? "oklch(0.75 0.18 60)" : "oklch(0.45 0.04 230)"} />
                <h3 style={{ fontSize: "13px", fontWeight: 700, color: parsed.unmatched.length > 0 ? "oklch(0.75 0.18 60)" : "oklch(0.45 0.04 230)" }}>
                  Unmatched — {parsed.unmatched.length} responses
                </h3>
              </div>
              {parsed.unmatched.length === 0 ? (
                <div style={{ textAlign: "center", padding: "30px 20px", color: "oklch(0.45 0.04 230)", fontSize: "13px" }}>
                  All responses matched! ✓
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "320px", overflowY: "auto" }}>
                  {parsed.unmatched.map((item, i) => (
                    <div key={i} style={{ padding: "10px 12px", background: "oklch(0.13 0.04 60 / 0.3)", border: "1px solid oklch(0.25 0.08 60)", borderRadius: "6px" }}>
                      <div style={{ fontSize: "12px", fontWeight: 700, color: "oklch(0.75 0.16 60)", marginBottom: "4px" }}>{item.name} <span style={{ fontWeight: 400, color: "oklch(0.52 0.08 60)" }}>(not in roster)</span></div>
                      <div style={{ fontSize: "11px", color: "oklch(0.50 0.04 230)", fontFamily: "var(--font-mono)", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {item.answer}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "space-between" }}>
            <button onClick={() => setStep("select")} style={cancelBtnStyle}>← Back</button>
            <button
              onClick={handleGrade}
              disabled={parsed.matched.length === 0}
              style={{ ...primaryBtnStyle, opacity: parsed.matched.length === 0 ? 0.5 : 1, display: "flex", alignItems: "center", gap: "6px" }}
            >
              <Zap size={14} /> Auto-Grade {parsed.matched.length} Responses
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Grading progress */}
      {step === "grade" && (
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", padding: "40px 20px", textAlign: "center" }}>
          <Zap size={40} color="oklch(0.68 0.20 195)" style={{ margin: "0 auto 16px", display: "block" }} />
          <h2 style={{ fontSize: "16px", fontWeight: 700, color: "oklch(0.80 0.06 230)", marginBottom: "8px" }}>
            AI Grading in Progress...
          </h2>
          <p style={{ color: "oklch(0.48 0.04 230)", fontSize: "13px", marginBottom: "24px" }}>
            Analyzing responses against answer key and rubric
          </p>
          <div style={{ maxWidth: "400px", margin: "0 auto 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "12px", color: "oklch(0.55 0.04 230)" }}>
              <span>Grading responses...</span>
              <span className="font-mono-custom">{gradingProgress}%</span>
            </div>
            <div style={{ height: "8px", background: "oklch(0.18 0.02 250)", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${gradingProgress}%`, background: "linear-gradient(90deg, oklch(0.60 0.22 250), oklch(0.68 0.20 195))", borderRadius: "4px", transition: "width 0.3s ease" }} />
            </div>
          </div>
          <p style={{ fontSize: "11px", color: "oklch(0.40 0.04 230)", fontFamily: "var(--font-mono)" }}>
            Scoring · Analyzing strengths & weaknesses · Generating feedback
          </p>
        </div>
      )}

      {/* Step 4: Review & Adjust */}
      {step === "review" && gradedResults.length > 0 && (
        <div>
          {/* Summary bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
            {[
              { label: "Graded", value: gradedResults.length, color: "oklch(0.65 0.15 250)" },
              { label: "Class Avg", value: `${avg}%`, color: avg >= 80 ? "oklch(0.68 0.20 145)" : avg >= 65 ? "oklch(0.75 0.18 60)" : "oklch(0.65 0.22 15)" },
              { label: "Highest", value: `${Math.max(...gradedResults.map((r) => r.score))}%`, color: "oklch(0.68 0.20 145)" },
              { label: "Lowest", value: `${Math.min(...gradedResults.map((r) => r.score))}%`, color: "oklch(0.65 0.22 15)" },
            ].map((s) => (
              <div key={s.label} style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", padding: "14px 16px", textAlign: "center" }}>
                <div className="font-display" style={{ fontSize: "22px", fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: "11px", color: "oklch(0.48 0.04 230)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "10px", overflow: "hidden", marginBottom: "16px" }}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={{ fontSize: "13px", fontWeight: 700, color: "oklch(0.80 0.06 230)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Results — Click Edit to Adjust
              </h2>
              <span style={{ fontSize: "11px", color: "oklch(0.45 0.04 230)" }}>{gradedResults.filter((r) => r.manuallyAdjusted).length} manually adjusted</span>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["Student", "Score", "Grade", "Feedback", "Strengths", "Weaknesses", ""].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: "10px", fontWeight: 700, color: "oklch(0.50 0.04 230)", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gradedResults.map((r) => (
                    <tr key={r.studentId} style={{ borderBottom: "1px solid oklch(0.14 0.02 250)" }}>
                      <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "oklch(0.85 0.04 230)" }}>{r.studentName}</div>
                        {r.manuallyAdjusted && <span style={{ fontSize: "10px", color: "oklch(0.60 0.15 60)", background: "oklch(0.15 0.05 60)", padding: "1px 6px", borderRadius: "3px" }}>Adjusted</span>}
                      </td>

                      {editingId === r.studentId ? (
                        <>
                          <td style={{ padding: "8px 14px" }}>
                            <input type="number" value={editScore} onChange={(e) => setEditScore(e.target.value)} min="0" max="100" style={{ ...inputStyle, width: "70px" }} />
                          </td>
                          <td style={{ padding: "8px 14px" }}>
                            <Gradebadge grade={parseInt(editScore) >= 90 ? "A" : parseInt(editScore) >= 80 ? "B" : parseInt(editScore) >= 70 ? "C" : parseInt(editScore) >= 60 ? "D" : "F"} />
                          </td>
                          <td style={{ padding: "8px 14px" }} colSpan={2}>
                            <input value={editFeedback} onChange={(e) => setEditFeedback(e.target.value)} style={{ ...inputStyle, width: "100%", minWidth: "200px" }} />
                          </td>
                          <td style={{ padding: "8px 14px" }} />
                          <td style={{ padding: "8px 14px" }}>
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button onClick={() => saveEdit(r.studentId)} style={{ padding: "4px 10px", background: "oklch(0.18 0.06 145)", border: "1px solid oklch(0.32 0.10 145)", borderRadius: "5px", cursor: "pointer", color: "oklch(0.68 0.20 145)", fontSize: "11px" }}>Save</button>
                              <button onClick={() => setEditingId(null)} style={{ padding: "4px 8px", background: "transparent", border: "1px solid oklch(0.22 0.03 250)", borderRadius: "5px", cursor: "pointer", color: "oklch(0.50 0.04 230)", fontSize: "11px" }}><X size={11} /></button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td style={{ padding: "12px 14px" }}><ScoreBar score={r.score} /></td>
                          <td style={{ padding: "12px 14px" }}><Gradebadge grade={r.letterGrade} /></td>
                          <td style={{ padding: "12px 14px", fontSize: "12px", color: "oklch(0.60 0.04 230)", maxWidth: "200px" }}>{r.feedback}</td>
                          <td style={{ padding: "12px 14px" }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                              {r.strengths.slice(0, 2).map((s, i) => (
                                <span key={i} style={{ fontSize: "11px", color: "oklch(0.62 0.16 145)", background: "oklch(0.13 0.04 145)", padding: "1px 7px", borderRadius: "3px", display: "inline-block" }}>+{s}</span>
                              ))}
                            </div>
                          </td>
                          <td style={{ padding: "12px 14px" }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                              {r.weaknesses.slice(0, 2).map((w, i) => (
                                <span key={i} style={{ fontSize: "11px", color: "oklch(0.62 0.18 15)", background: "oklch(0.13 0.05 15)", padding: "1px 7px", borderRadius: "3px", display: "inline-block" }}>−{w}</span>
                              ))}
                            </div>
                          </td>
                          <td style={{ padding: "12px 14px" }}>
                            <button onClick={() => startEdit(r.studentId)} style={{ padding: "4px 10px", background: "oklch(0.15 0.03 250)", border: "1px solid oklch(0.25 0.05 250)", borderRadius: "5px", cursor: "pointer", color: "oklch(0.60 0.12 250)", fontSize: "11px", display: "flex", alignItems: "center", gap: "4px" }}>
                              <Edit3 size={11} /> Edit
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "space-between" }}>
            <button onClick={() => setStep("parse")} style={cancelBtnStyle}>← Back</button>
            <button onClick={handleSave} style={{ ...primaryBtnStyle, display: "flex", alignItems: "center", gap: "6px" }}>
              <Save size={14} /> Save {gradedResults.length} Grades
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: "block", fontSize: "11px", fontWeight: 600, color: "oklch(0.55 0.04 230)", marginBottom: "5px", textTransform: "uppercase", letterSpacing: "0.06em" };
const inputStyle: React.CSSProperties = { width: "100%", padding: "8px 12px", background: "oklch(0.11 0.018 250)", border: "1px solid oklch(0.22 0.03 250)", borderRadius: "6px", color: "oklch(0.88 0.03 230)", fontSize: "13px", outline: "none" };
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: "pointer" };
const textareaStyle: React.CSSProperties = { ...inputStyle, resize: "vertical", fontFamily: "var(--font-mono)", lineHeight: 1.6, fontSize: "12px" };
const primaryBtnStyle: React.CSSProperties = { padding: "8px 18px", background: "linear-gradient(135deg, oklch(0.55 0.22 250), oklch(0.62 0.20 195))", border: "none", borderRadius: "6px", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" as const };
const cancelBtnStyle: React.CSSProperties = { padding: "8px 16px", background: "transparent", border: "1px solid oklch(0.24 0.03 250)", borderRadius: "6px", color: "oklch(0.55 0.04 230)", fontSize: "13px", cursor: "pointer" };
