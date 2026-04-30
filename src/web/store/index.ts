import { create } from "zustand";

// ── Types ──────────────────────────────────────────────────────────────────

export interface Student {
  id: string;
  name: string;
  email?: string;
}

export interface Classroom {
  id: string;
  name: string;
  subject: string;
  gradeLevel: string;
  students: Student[];
  createdAt: string;
}

export interface Lesson {
  id: string;
  classroomId: string;
  title: string;
  topic: string;
  gradeLevel: string;
  subject: string;
  lessonLength: string;
  objective: string;
  outline: string;
  activity: string;
  assignment: string;
  answerKey: string;
  createdAt: string;
}

export interface GradedResponse {
  studentId: string;
  studentName: string;
  answer: string;
  score: number;
  letterGrade: string;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  manuallyAdjusted?: boolean;
}

export interface Assignment {
  id: string;
  classroomId: string;
  lessonId?: string;
  title: string;
  question: string;
  answerKey: string;
  rubric: string;
  dueDate: string;
  gradedResponses: GradedResponse[];
  status: "draft" | "active" | "graded";
  createdAt: string;
}

export interface AppState {
  classrooms: Classroom[];
  lessons: Lesson[];
  assignments: Assignment[];

  // Actions
  addClassroom: (c: Omit<Classroom, "id" | "createdAt">) => string;
  updateClassroom: (id: string, updates: Partial<Classroom>) => void;
  deleteClassroom: (id: string) => void;
  addStudentsToClassroom: (classroomId: string, students: Student[]) => void;

  addLesson: (l: Omit<Lesson, "id" | "createdAt">) => string;
  updateLesson: (id: string, updates: Partial<Lesson>) => void;

  addAssignment: (a: Omit<Assignment, "id" | "createdAt">) => string;
  updateAssignment: (id: string, updates: Partial<Assignment>) => void;
  saveGradedResponses: (assignmentId: string, responses: GradedResponse[]) => void;
  updateGrade: (assignmentId: string, studentId: string, updates: Partial<GradedResponse>) => void;
}

// ── Sample Data ────────────────────────────────────────────────────────────

const sampleClassrooms: Classroom[] = [
  {
    id: "cls-1",
    name: "Period 3 — Biology",
    subject: "Biology",
    gradeLevel: "10th Grade",
    createdAt: "2026-01-15",
    students: [
      { id: "s1", name: "Aaliyah Johnson" },
      { id: "s2", name: "Brandon Lee" },
      { id: "s3", name: "Carmen Rivera" },
      { id: "s4", name: "David Chen" },
      { id: "s5", name: "Elena Petrov" },
      { id: "s6", name: "Felix Okonkwo" },
      { id: "s7", name: "Grace Kim" },
      { id: "s8", name: "Hassan Al-Rashid" },
    ],
  },
  {
    id: "cls-2",
    name: "AP Chemistry Block A",
    subject: "Chemistry",
    gradeLevel: "12th Grade",
    createdAt: "2026-01-15",
    students: [
      { id: "s9", name: "Isabelle Moreau" },
      { id: "s10", name: "Jake Thompson" },
      { id: "s11", name: "Keisha Williams" },
      { id: "s12", name: "Liam O'Brien" },
      { id: "s13", name: "Maya Patel" },
      { id: "s14", name: "Noah Garcia" },
    ],
  },
  {
    id: "cls-3",
    name: "English Literature — 7th",
    subject: "English",
    gradeLevel: "7th Grade",
    createdAt: "2026-01-20",
    students: [
      { id: "s15", name: "Olivia Bennett" },
      { id: "s16", name: "Patrick Huang" },
      { id: "s17", name: "Quinn Adeyemi" },
      { id: "s18", name: "Rachel Stone" },
      { id: "s19", name: "Samuel Torres" },
      { id: "s20", name: "Talia Nguyen" },
    ],
  },
];

const sampleLessons: Lesson[] = [
  {
    id: "lsn-1",
    classroomId: "cls-1",
    title: "Cell Division: Mitosis & Meiosis",
    topic: "Cell Division",
    gradeLevel: "10th Grade",
    subject: "Biology",
    lessonLength: "50 minutes",
    objective: "Students will distinguish mitosis from meiosis and explain their roles in growth and reproduction",
    outline: `1. Hook (5 min): Show time-lapse of cell division\n2. Direct Instruction (15 min): Mitosis phases (PMAT) with diagrams\n3. Guided Practice (10 min): Compare/contrast chart\n4. Meiosis introduction (10 min): Key differences — two divisions, genetic variation\n5. Activity (8 min): Sorting cards — mitosis vs meiosis events\n6. Exit ticket (2 min)`,
    activity: "Students use pipe cleaners and beads to model chromosome behavior during each phase of mitosis and meiosis. Partners compare their models and identify 3 key differences.",
    assignment: "In 3–5 sentences, explain why a skin cell uses mitosis while a reproductive cell uses meiosis. Include the terms: chromosome number, diploid, haploid, and genetic variation.",
    answerKey: `A complete response should:\n- State mitosis produces 2 identical diploid daughter cells (same chromosome number as parent)\n- State meiosis produces 4 haploid cells (half the chromosome number)\n- Explain skin cells need identical copies for growth/repair (mitosis)\n- Explain reproductive cells need genetic variation and half chromosomes to combine with another cell during fertilization (meiosis)\n- Use all 4 vocabulary terms correctly`,
    createdAt: "2026-02-10",
  },
  {
    id: "lsn-2",
    classroomId: "cls-2",
    title: "Stoichiometry: Mole Ratios",
    topic: "Stoichiometry",
    gradeLevel: "12th Grade",
    subject: "Chemistry",
    lessonLength: "55 minutes",
    objective: "Students will use mole ratios to calculate reactant/product quantities in chemical reactions",
    outline: `1. Review (5 min): Balancing equations\n2. Introduce mole concept (10 min)\n3. Mole ratio from balanced equation (10 min)\n4. Worked examples (15 min): 3 problems step by step\n5. Partner practice (12 min)\n6. Debrief (3 min)`,
    activity: "Cookie recipe analogy: if recipe needs 2 eggs per 12 cookies, how many eggs for 36 cookies? Scale to chemical reactions.",
    assignment: "Given the reaction: 2H₂ + O₂ → 2H₂O. If you start with 4 moles of H₂, how many moles of water are produced? Show your mole ratio setup and calculation.",
    answerKey: `Correct answer: 4 moles H₂O\nMole ratio: 2 mol H₂O / 2 mol H₂ = 1:1\nCalculation: 4 mol H₂ × (2 mol H₂O / 2 mol H₂) = 4 mol H₂O\nFull credit requires: balanced equation recognition, correct mole ratio, dimensional analysis setup, correct answer with units`,
    createdAt: "2026-02-12",
  },
];

const sampleAssignments: Assignment[] = [
  {
    id: "asgn-1",
    classroomId: "cls-1",
    lessonId: "lsn-1",
    title: "Cell Division Short Response",
    question: "In 3–5 sentences, explain why a skin cell uses mitosis while a reproductive cell uses meiosis. Include: chromosome number, diploid, haploid, and genetic variation.",
    answerKey: `A complete response should:\n- State mitosis produces 2 identical diploid daughter cells\n- State meiosis produces 4 haploid cells\n- Explain skin cells need mitosis for growth/repair\n- Explain reproductive cells need meiosis for genetic variation and half chromosomes\n- Use all 4 vocabulary terms correctly`,
    rubric: "25 pts each: correct use of mitosis/diploid, correct use of meiosis/haploid, explains skin cell purpose, explains reproductive cell purpose",
    dueDate: "2026-02-17",
    status: "graded",
    createdAt: "2026-02-10",
    gradedResponses: [
      {
        studentId: "s1",
        studentName: "Aaliyah Johnson",
        answer: "Skin cells use mitosis because they need to create identical copies for repair. Mitosis keeps the diploid chromosome number the same. Reproductive cells use meiosis to create haploid cells with half the chromosomes, which allows genetic variation when the egg and sperm combine.",
        score: 92,
        letterGrade: "A",
        feedback: "Excellent response. Clear understanding of both processes with proper vocabulary use.",
        strengths: ["Correct diploid/haploid usage", "Explains purpose of each process", "Good vocabulary integration"],
        weaknesses: ["Could mention the number of daughter cells produced"],
        missingConcepts: [],
      },
      {
        studentId: "s2",
        studentName: "Brandon Lee",
        answer: "Skin cells divide using mitosis to make copies. Reproductive cells use a different process. The number of chromosomes changes.",
        score: 48,
        letterGrade: "F",
        feedback: "Response lacks key vocabulary and specific explanations. Missing diploid, haploid, and genetic variation.",
        strengths: ["Basic idea of different processes is present"],
        weaknesses: ["No vocabulary terms used", "No explanation of chromosome numbers", "Too vague"],
        missingConcepts: ["diploid", "haploid", "genetic variation", "meiosis name"],
      },
      {
        studentId: "s3",
        studentName: "Carmen Rivera",
        answer: "Mitosis is used in skin cells to produce two identical diploid daughter cells for growth and repair. Meiosis is used in reproductive cells because it produces four haploid cells and introduces genetic variation through crossing over, which is important for diversity in offspring.",
        score: 98,
        letterGrade: "A",
        feedback: "Outstanding. Mentioned crossing over as a mechanism for genetic variation — above and beyond.",
        strengths: ["All vocabulary used correctly", "Mentioned crossing over", "Clear cause-effect structure"],
        weaknesses: [],
        missingConcepts: [],
      },
      {
        studentId: "s4",
        studentName: "David Chen",
        answer: "Skin cells need to replace damaged cells so they use mitosis which keeps the diploid number. Sex cells use meiosis to become haploid so they can join with another haploid cell. This creates genetic variation in the offspring.",
        score: 88,
        letterGrade: "B",
        feedback: "Strong response. Good understanding of the purpose behind each process.",
        strengths: ["Correct diploid/haploid", "Explains purpose clearly", "Mentions combining of haploid cells"],
        weaknesses: ["Didn't explicitly mention 'chromosome number' as a term"],
        missingConcepts: ["chromosome number (term)"],
      },
      {
        studentId: "s5",
        studentName: "Elena Petrov",
        answer: "Mitosis makes diploid cells for skin repair. Meiosis makes haploid cells for reproduction with genetic variation.",
        score: 72,
        letterGrade: "C",
        feedback: "All key terms are present but explanation is too brief. Need more elaboration on why each process serves its purpose.",
        strengths: ["All vocabulary terms included", "Correct assignment of processes to cell types"],
        weaknesses: ["Responses too brief", "No explanation of mechanism"],
        missingConcepts: ["explanation depth", "chromosome number specifics"],
      },
      {
        studentId: "s6",
        studentName: "Felix Okonkwo",
        answer: "Skin cells use mitosis because you need lots of identical cells to fix wounds and grow. The chromosome number stays diploid. Reproductive cells need to be haploid so when egg and sperm meet the baby has the right amount of chromosomes. Meiosis also shuffles genes for genetic variation.",
        score: 95,
        letterGrade: "A",
        feedback: "Excellent. Practical reasoning is strong and all concepts are accurate.",
        strengths: ["Great practical reasoning", "All 4 terms correct", "Explains chromosome count restoration"],
        weaknesses: [],
        missingConcepts: [],
      },
      {
        studentId: "s7",
        studentName: "Grace Kim",
        answer: "Mitosis and meiosis are both types of cell division. Skin uses one type and reproduction uses the other type. They are different because of the chromosomes.",
        score: 35,
        letterGrade: "F",
        feedback: "Very incomplete. Does not use required vocabulary or explain the purpose of either process.",
        strengths: ["Recognizes they are different"],
        weaknesses: ["No vocabulary", "No explanation", "Too vague to earn points"],
        missingConcepts: ["diploid", "haploid", "genetic variation", "chromosome number", "mitosis purpose", "meiosis purpose"],
      },
      {
        studentId: "s8",
        studentName: "Hassan Al-Rashid",
        answer: "A skin cell uses mitosis to maintain the diploid chromosome number and produce identical daughter cells for tissue repair and growth. A reproductive cell uses meiosis to reduce the chromosome number to haploid, ensuring that when fertilization occurs, the zygote has the correct diploid number. Meiosis also introduces genetic variation through independent assortment and crossing over.",
        score: 100,
        letterGrade: "A",
        feedback: "Perfect response. Demonstrates deep understanding and went beyond by mentioning independent assortment.",
        strengths: ["Perfect vocabulary use", "Mentions fertilization restoring diploid", "Independent assortment and crossing over"],
        weaknesses: [],
        missingConcepts: [],
      },
    ],
  },
  {
    id: "asgn-2",
    classroomId: "cls-2",
    lessonId: "lsn-2",
    title: "Mole Ratio Calculation",
    question: "Given: 2H₂ + O₂ → 2H₂O. If you start with 4 moles of H₂, how many moles of water are produced? Show your mole ratio setup.",
    answerKey: "4 moles H₂O. Mole ratio 1:1. Must show dimensional analysis.",
    rubric: "25 pts: balanced equation, 25 pts: correct ratio, 25 pts: calculation setup, 25 pts: correct answer with units",
    dueDate: "2026-02-19",
    status: "graded",
    createdAt: "2026-02-12",
    gradedResponses: [
      { studentId: "s9", studentName: "Isabelle Moreau", answer: "Mole ratio = 2:2 = 1:1. 4 mol H₂ × (2/2) = 4 mol H₂O", score: 100, letterGrade: "A", feedback: "Perfect setup and answer.", strengths: ["Correct ratio", "Dimensional analysis", "Units"], weaknesses: [], missingConcepts: [] },
      { studentId: "s10", studentName: "Jake Thompson", answer: "4 moles of water", score: 50, letterGrade: "F", feedback: "Correct answer but no work shown.", strengths: ["Correct numerical answer"], weaknesses: ["No mole ratio shown", "No dimensional analysis"], missingConcepts: ["setup", "ratio derivation"] },
      { studentId: "s11", studentName: "Keisha Williams", answer: "Ratio is 2H₂:2H₂O = 1:1. 4×1 = 4 moles H₂O", score: 95, letterGrade: "A", feedback: "Excellent. Minor notation issue but method is correct.", strengths: ["Ratio correct", "Calculation correct"], weaknesses: ["Notation could be cleaner"], missingConcepts: [] },
      { studentId: "s12", studentName: "Liam O'Brien", answer: "2 moles of water because ratio is 2:1", score: 25, letterGrade: "F", feedback: "Incorrect ratio interpretation. The ratio is 1:1 not 2:1.", strengths: ["Attempted ratio method"], weaknesses: ["Incorrect ratio", "Wrong answer"], missingConcepts: ["mole ratio reading"] },
      { studentId: "s13", studentName: "Maya Patel", answer: "The balanced equation shows 2 mol H₂ produces 2 mol H₂O. So 4 mol H₂ × (2 mol H₂O/2 mol H₂) = 4 mol H₂O", score: 100, letterGrade: "A", feedback: "Perfect dimensional analysis.", strengths: ["Full dimensional analysis", "Correct units", "Clear reasoning"], weaknesses: [], missingConcepts: [] },
      { studentId: "s14", studentName: "Noah Garcia", answer: "4 mol H₂O. The 1:1 ratio means equal moles.", score: 88, letterGrade: "B", feedback: "Correct answer, ratio stated but not fully derived from equation.", strengths: ["Correct ratio understanding", "Correct answer"], weaknesses: ["Didn't show derivation from equation"], missingConcepts: [] },
    ],
  },
  {
    id: "asgn-3",
    classroomId: "cls-3",
    title: "Theme Analysis — The Outsiders",
    question: "Identify one major theme in 'The Outsiders' and explain how Hinton develops it using at least two examples from the text.",
    answerKey: "Strong themes: social class division, loyalty/brotherhood, loss of innocence. Must have 2 specific text examples and thematic analysis connecting them.",
    rubric: "Theme clearly stated (20), first example with explanation (25), second example with explanation (25), overall thematic analysis (20), writing quality (10)",
    dueDate: "2026-02-21",
    status: "active",
    createdAt: "2026-02-14",
    gradedResponses: [],
  },
];

// ── Store ──────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export const useStore = create<AppState>((set) => ({
  classrooms: sampleClassrooms,
  lessons: sampleLessons,
  assignments: sampleAssignments,

  addClassroom: (c) => {
    const id = "cls-" + uid();
    set((s) => ({
      classrooms: [...s.classrooms, { ...c, id, createdAt: new Date().toISOString().split("T")[0] }],
    }));
    return id;
  },

  updateClassroom: (id, updates) =>
    set((s) => ({ classrooms: s.classrooms.map((c) => (c.id === id ? { ...c, ...updates } : c)) })),

  deleteClassroom: (id) =>
    set((s) => ({ classrooms: s.classrooms.filter((c) => c.id !== id) })),

  addStudentsToClassroom: (classroomId, students) =>
    set((s) => ({
      classrooms: s.classrooms.map((c) =>
        c.id === classroomId ? { ...c, students: [...c.students, ...students] } : c
      ),
    })),

  addLesson: (l) => {
    const id = "lsn-" + uid();
    set((s) => ({
      lessons: [...s.lessons, { ...l, id, createdAt: new Date().toISOString().split("T")[0] }],
    }));
    return id;
  },

  updateLesson: (id, updates) =>
    set((s) => ({ lessons: s.lessons.map((l) => (l.id === id ? { ...l, ...updates } : l)) })),

  addAssignment: (a) => {
    const id = "asgn-" + uid();
    set((s) => ({
      assignments: [...s.assignments, { ...a, id, createdAt: new Date().toISOString().split("T")[0] }],
    }));
    return id;
  },

  updateAssignment: (id, updates) =>
    set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...updates } : a)) })),

  saveGradedResponses: (assignmentId, responses) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === assignmentId ? { ...a, gradedResponses: responses, status: "graded" as const } : a
      ),
    })),

  updateGrade: (assignmentId, studentId, updates) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              gradedResponses: a.gradedResponses.map((r) =>
                r.studentId === studentId ? { ...r, ...updates, manuallyAdjusted: true } : r
              ),
            }
          : a
      ),
    })),
}));
