// ── Simulated Grading Engine ───────────────────────────────────────────────
// Structured to later accept a real AI model call (swap simulateGrade for an API call)

import type { GradedResponse } from "../store";

export interface GradingInput {
  studentId: string;
  studentName: string;
  answer: string;
  answerKey: string;
  rubric: string;
  subject?: string;
}

function scoreFromLength(answer: string): number {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  if (words < 5) return 20 + Math.random() * 15;
  if (words < 15) return 40 + Math.random() * 20;
  if (words < 30) return 60 + Math.random() * 15;
  if (words < 50) return 72 + Math.random() * 18;
  return 82 + Math.random() * 18;
}

function keywordOverlap(answer: string, key: string): number {
  const keyWords = key
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 4);
  const answerLower = answer.toLowerCase();
  const matched = keyWords.filter((w) => answerLower.includes(w));
  return keyWords.length ? matched.length / keyWords.length : 0;
}

function scoreToLetter(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

const positiveFeedback = [
  "Demonstrates strong conceptual understanding.",
  "Clear and well-structured response.",
  "Excellent use of relevant terminology.",
  "Shows deep engagement with the material.",
  "Response is accurate and detailed.",
];

const improvementFeedback = [
  "Response lacks depth — expand on key concepts.",
  "Key vocabulary is missing from the answer.",
  "The explanation is present but needs more specificity.",
  "Add examples to support your explanation.",
  "Review the core concepts and provide more detail.",
];

const poorFeedback = [
  "Very incomplete — revisit the lesson material.",
  "Missing most required concepts. Please resubmit.",
  "Demonstrates limited understanding of the topic.",
];

function extractMissingConcepts(answer: string, answerKey: string): string[] {
  const keyTerms = answerKey.match(/[A-Za-z]{5,}/g) || [];
  const unique = [...new Set(keyTerms.map((t) => t.toLowerCase()))];
  const answerLower = answer.toLowerCase();
  return unique
    .filter((t) => !answerLower.includes(t))
    .slice(0, 4)
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1));
}

export function simulateGrade(input: GradingInput): GradedResponse {
  const lengthScore = scoreFromLength(input.answer);
  const overlapScore = keywordOverlap(input.answer, input.answerKey) * 100;

  // Weighted combination
  let rawScore = lengthScore * 0.45 + overlapScore * 0.55;

  // Add small random variance (±5)
  rawScore += (Math.random() - 0.5) * 10;
  rawScore = Math.max(10, Math.min(100, rawScore));
  const score = Math.round(rawScore);

  const letterGrade = scoreToLetter(score);

  let feedback: string;
  let strengths: string[];
  let weaknesses: string[];

  if (score >= 85) {
    feedback = positiveFeedback[Math.floor(Math.random() * positiveFeedback.length)];
    strengths = ["Strong vocabulary use", "Clear explanation", "Addresses key concepts"];
    weaknesses = score < 95 ? ["Could include additional supporting detail"] : [];
  } else if (score >= 65) {
    feedback = improvementFeedback[Math.floor(Math.random() * improvementFeedback.length)];
    strengths = ["Basic understanding present", "Partial vocabulary use"];
    weaknesses = ["Needs more depth", "Missing some key terms"];
  } else {
    feedback = poorFeedback[Math.floor(Math.random() * poorFeedback.length)];
    strengths = score > 25 ? ["Partial attempt made"] : ["Response submitted"];
    weaknesses = ["Incomplete response", "Missing key concepts", "Insufficient detail"];
  }

  const missingConcepts = extractMissingConcepts(input.answer, input.answerKey);

  return {
    studentId: input.studentId,
    studentName: input.studentName,
    answer: input.answer,
    score,
    letterGrade,
    feedback,
    strengths,
    weaknesses,
    missingConcepts,
  };
}

export function parseBulkAnswers(
  text: string,
  students: Array<{ id: string; name: string }>
): { matched: Array<{ student: { id: string; name: string }; answer: string }>; unmatched: Array<{ name: string; answer: string }> } {
  // Parse format:
  // Student Name:
  // Answer text here
  //
  // Student Name:
  // Answer text here
  
  const matched: Array<{ student: { id: string; name: string }; answer: string }> = [];
  const unmatched: Array<{ name: string; answer: string }> = [];

  // Split by lines that look like a student name (ends with colon, or "Name: Answer")
  const blocks: Array<{ name: string; answer: string }> = [];

  // Strategy: split on lines where the entire line is "SomeName:" or "Name: answer inline"
  const lines = text.split("\n");
  let currentName = "";
  let currentAnswerLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      // Empty line — could be separator
      continue;
    }

    // Check if this line is a student name header (ends with colon, no long text)
    const nameHeaderMatch = trimmed.match(/^([^:]{2,50}):\s*$/);
    // Or "Name: answer on same line"
    const nameInlineMatch = trimmed.match(/^([^:]{2,50}):\s+(.+)$/);

    if (nameHeaderMatch) {
      // Save previous block
      if (currentName && currentAnswerLines.length > 0) {
        blocks.push({ name: currentName.trim(), answer: currentAnswerLines.join(" ").trim() });
      }
      currentName = nameHeaderMatch[1].trim();
      currentAnswerLines = [];
    } else if (nameInlineMatch) {
      // Check if the part before colon looks like a name (2-4 words, capitalized)
      const potentialName = nameInlineMatch[1].trim();
      const wordCount = potentialName.split(/\s+/).length;
      const looksLikeName = wordCount <= 4 && /^[A-Z]/.test(potentialName);

      if (looksLikeName) {
        if (currentName && currentAnswerLines.length > 0) {
          blocks.push({ name: currentName.trim(), answer: currentAnswerLines.join(" ").trim() });
        }
        currentName = potentialName;
        currentAnswerLines = [nameInlineMatch[2].trim()];
      } else {
        currentAnswerLines.push(trimmed);
      }
    } else {
      currentAnswerLines.push(trimmed);
    }
  }

  // Last block
  if (currentName && currentAnswerLines.length > 0) {
    blocks.push({ name: currentName.trim(), answer: currentAnswerLines.join(" ").trim() });
  }

  // Match to students (fuzzy: lowercase comparison)
  for (const block of blocks) {
    const nameLower = block.name.toLowerCase();
    const student = students.find(
      (s) =>
        s.name.toLowerCase() === nameLower ||
        s.name.toLowerCase().includes(nameLower) ||
        nameLower.includes(s.name.toLowerCase().split(" ")[0]) // first name match
    );
    if (student) {
      matched.push({ student, answer: block.answer });
    } else {
      unmatched.push(block);
    }
  }

  return { matched, unmatched };
}

export function generateLessonContent(params: {
  topic: string;
  gradeLevel: string;
  subject: string;
  lessonLength: string;
  objective: string;
}): { outline: string; activity: string; assignment: string; answerKey: string } {
  const { topic, gradeLevel, subject, lessonLength, objective } = params;

  const outline = `1. Hook / Engagement (5 min): Pose a thought-provoking question or show a visual related to ${topic}.
2. Direct Instruction (${Math.round(parseInt(lessonLength) * 0.3 || 15)} min): Introduce core concepts of ${topic} with examples and visuals.
3. Guided Practice (${Math.round(parseInt(lessonLength) * 0.2 || 10)} min): Work through 2–3 examples as a class. Students annotate notes.
4. Independent / Partner Activity (${Math.round(parseInt(lessonLength) * 0.25 || 12)} min): Students apply concepts in structured activity.
5. Discussion & Debrief (${Math.round(parseInt(lessonLength) * 0.15 || 8)} min): Share findings, clarify misconceptions.
6. Exit Ticket (5 min): Quick formative check tied to objective: "${objective}"`;

  const activity = `Collaborative Inquiry Activity — "${topic} Explorer"
Students work in pairs to:
1. Review a provided scenario or data set related to ${topic}.
2. Answer 3 guided questions connecting ${topic} to real-world applications.
3. Create a brief visual (diagram, chart, or concept map) summarizing their findings.
4. Share one key insight with the class.
Materials: worksheet, colored pencils or markers, reference sheet.
${gradeLevel} appropriate scaffolding: sentence frames and vocabulary bank provided.`;

  const assignment = `Short Response Assignment — ${topic}
Grade Level: ${gradeLevel} | Subject: ${subject}

Directions: In 3–5 complete sentences, respond to the following prompt. Use at least 3 key vocabulary terms from today's lesson.

Prompt: Explain the most important concept you learned about "${topic}" today. How does it connect to the broader ideas in ${subject}? Provide one real-world example that illustrates your explanation.

Learning Objective Reference: ${objective}`;

  const answerKey = `Grading Rubric — ${topic} Short Response (100 pts)

CONTENT (70 pts):
• Accurately explains the main concept of ${topic} (25 pts)
• Makes a clear connection to broader ${subject} concepts (20 pts)
• Provides a relevant, accurate real-world example (15 pts)
• Uses 3+ vocabulary terms correctly (10 pts)

WRITING QUALITY (20 pts):
• Complete sentences, clear structure (10 pts)
• Response is 3–5 sentences as directed (5 pts)
• Correct grammar and spelling (5 pts)

MEETS OBJECTIVE (10 pts):
• Response directly addresses: "${objective}" (10 pts)

SCORING GUIDE:
90–100: Exceeds expectations — deep understanding, excellent example
80–89: Meets expectations — solid understanding, adequate example
70–79: Approaching — partial understanding, weak example
Below 70: Not meeting — incomplete or inaccurate response`;

  return { outline, activity, assignment, answerKey };
}
