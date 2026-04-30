# TeachersAREsuite

> AI-powered teacher productivity suite for managing classrooms, generating lessons, grading assignments, and analyzing student performance.

![TeachersAREsuite Banner](https://img.shields.io/badge/TeachersAREsuite-MVP%20v1.0-blue?style=flat-square&logo=graduation-cap) ![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38b2ac?style=flat-square&logo=tailwind-css)

## 🚀 Quick Start

### Prerequisites
- Node.js 24+
- Bun (recommended) or npm

### Installation

```bash
git clone https://github.com/daveybabypirate/TeacherAREsuite.git
cd TeacherAREsuite
bun install
```

### Running Locally

```bash
bun dev
# Starts on http://localhost:9669
```

Opens with:
- 3 sample classrooms with 20 students
- 2 pre-generated lessons
- 3 assignments (2 graded, 1 active)
- Full sample grading data ready to explore

### Quick Test Flow

1. **Dashboard** → See overview of all classrooms, students, assignments
2. **Classrooms** → Expand a classroom, add new students
3. **Lessons** → Generate a new AI lesson (topic, objective → lesson outline + assignment)
4. **Assignments** → View all assignments and existing grades
5. **Import & Grade** → Paste bulk student answers → auto-grade → review → save
6. **Insights** → View class-wide and student-level performance analysis

## 📋 Features

### Dashboard
- **Overview Stats**: Total classrooms, students, assignments, grades
- **Class Performance**: Average scores per classroom with progress bars
- **Recent Activity**: Latest grading results with average scores
- **Quick Actions**: One-click navigation to all major features

### Classroom Management
- Create multiple classrooms with name, subject, grade level
- Add students one-by-one or bulk paste (one name per line)
- Expandable roster showing all students with avatars
- Remove students individually

### Lesson Generator (AI-Powered)
- **Inputs**: Topic, subject, grade level, lesson length, learning objective
- **Auto-Generates**:
  - Structured lesson outline (5-6 stages with timing)
  - Interactive activity description
  - Assignment prompt/question
  - Answer key and grading rubric
- Save lessons to specific classrooms
- Auto-creates companion assignment
- Structured for easy LLM integration

### Assignment Management
- Create custom assignments manually
- Auto-create from lesson generator
- View assignment details with questions and answer keys
- Filter by classroom and status (draft/active/graded)

### Bulk Import & Auto-Grading
- **Step 1 - Select**: Choose classroom and assignment
- **Step 2 - Parse**: Paste bulk responses in simple format
  ```
  Student Name:
  Answer text here
  
  Another Name:
  Answer text here
  ```
- **Step 3 - Grade**: AI grades all responses (simulated, ready for real LLM)
- **Step 4 - Review**: Edit scores and feedback before saving
- Intelligent name matching (fuzzy matching against roster)
- Shows matched vs unmatched responses

### Grading Engine
**For each response, the system produces:**
- Score (0-100)
- Letter grade (A-F)
- Detailed feedback
- Strengths identified (3-5)
- Weaknesses identified (3-5)
- Missing concepts (up to 4)

**Grading factors:**
- Response length and completeness
- Keyword overlap with answer key
- Vocabulary and terminology usage

### Performance Analytics
**Class-Wide Insights:**
- Average class score with trend
- Grade distribution (A-F histogram)
- Passing rate (≥70) and support needed (<65)
- Top common weaknesses
- Top common strengths
- Top missing concepts (reteaching focus)
- Per-student summary table

**Student-Level Insights:**
- Individual student card with average score
- All identified strengths across assignments
- All identified weaknesses across assignments
- Missing concepts with frequency tracking
- Full assignment history with trends
- Manual adjustment indicators

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **State**: Zustand (local-first)
- **Styling**: Tailwind CSS v4 + Custom OKLCH colors
- **Icons**: Lucide React
- **Routing**: Wouter
- **Backend Ready**: Hono + Cloudflare Workers (D1 database)

### Project Structure

```
TeacherAREsuite/
├── src/
│   ├── web/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx      # Overview & metrics
│   │   │   ├── Classrooms.tsx     # Classroom + student CRUD
│   │   │   ├── Lessons.tsx        # Lesson generator
│   │   │   ├── Assignments.tsx    # Assignment management
│   │   │   ├── ImportGrade.tsx    # 4-step grading workflow
│   │   │   └── Insights.tsx       # Analytics
│   │   ├── components/
│   │   │   ├── Layout.tsx         # Sidebar + main layout
│   │   │   └── ui/GradeBadge.tsx  # Grade/status badges
│   │   ├── store/
│   │   │   └── index.ts           # Zustand + sample data
│   │   ├── lib/
│   │   │   └── grading.ts         # Grading engine + parsing
│   │   ├── styles.css             # Dark theme + animations
│   │   └── app.tsx                # Route setup
│   └── api/
│       ├── index.ts               # Hono API routes (ready for expansion)
│       └── database/              # D1 schema
├── design.md                      # Design system
├── PROJECT_SUMMARY.md             # Full feature breakdown
└── README.md                      # This file
```

### Data Model

```typescript
// Classrooms contain students
Classroom {
  id: string
  name: string
  subject: string
  gradeLevel: string
  students: Student[]
  createdAt: string
}

// Assignments track responses
Assignment {
  id: string
  classroomId: string
  title: string
  question: string
  answerKey: string
  rubric: string
  dueDate: string
  gradedResponses: GradedResponse[]
  status: "draft" | "active" | "graded"
}

// Each response has full grading data
GradedResponse {
  studentId: string
  studentName: string
  answer: string
  score: number (0-100)
  letterGrade: "A" | "B" | "C" | "D" | "F"
  feedback: string
  strengths: string[]
  weaknesses: string[]
  missingConcepts: string[]
  manuallyAdjusted?: boolean
}
```

## 🎨 Design System

**Color Palette:**
- **Background**: Deep Navy (`oklch(0.09 0.015 250)`)
- **Primary**: Electric Blue (`oklch(0.60 0.22 250)`)
- **Accent**: Cyan (`oklch(0.68 0.20 195)`)
- **Success**: Emerald (`oklch(0.70 0.20 145)`)
- **Warning**: Amber (`oklch(0.75 0.18 60)`)
- **Danger**: Rose (`oklch(0.60 0.22 15)`)

**Typography:**
- **Display**: Orbitron (futuristic, geometric)
- **Body**: DM Sans (clean, professional)
- **Data**: JetBrains Mono (precise, technical)

**Theme**: Futuristic AI command center — think mission control for teachers. Dark, professional, zero childish classroom vibes.

## 📈 API Ready

The Hono backend is fully structured for adding real endpoints:

```typescript
// src/api/index.ts is ready for:
- POST /api/classrooms
- GET /api/classrooms/:id
- POST /api/assignments/:id/grade
- GET /api/insights/:classroomId
- POST /api/lessons/generate (connect to real LLM)
```

## 🔮 Upcoming Enhancements

### LLM Integration
Replace simulated grading with real AI:
```typescript
// Currently: simulateGrade()
// Future: gradeWithClaude() or gradeWithGPT()
```

### Backend Integration
- Move to D1 database
- Implement Hono API routes
- Add real authentication

### Features
- [ ] Teacher authentication & sessions
- [ ] Parent/guardian notifications
- [ ] Student self-serve grade viewing
- [ ] Progress reports (PDF export)
- [ ] Class messaging & announcements
- [ ] Multiple question types (MC, T/F, essay, etc.)
- [ ] Timed assignments
- [ ] LMS integration (Canvas, Blackboard)
- [ ] Plagiarism detection
- [ ] Real-time collaboration

## 🚀 Deployment

### Deploy to Runable (Recommended)

```bash
bun deploy
```

This will:
1. Build the project
2. Deploy to Cloudflare Workers
3. Set up D1 database
4. Generate live URL (e.g., `https://xxxxxxxx.runable.site`)

### Manual Deployment

1. Push to GitHub: `git push origin main`
2. Connect repository to Runable dashboard
3. Runable CI/CD will auto-build and deploy

## 📖 Documentation

- **PROJECT_SUMMARY.md** - Complete feature breakdown
- **design.md** - Design system and component guidelines
- **GIT_PUSH_INSTRUCTIONS.md** - How to push to GitHub

## 🛠️ Development

### Environment Variables

Create `.env.local`:
```
VITE_API_BASE=http://localhost:8787
```

### Scripts

```bash
bun dev           # Start dev server (port 9669)
bun build         # Build for production
bun deploy        # Deploy to Cloudflare Workers
bun test          # Run tests (when added)
```

### Adding Dependencies

```bash
bun add <package>
```

### Code Style

- TypeScript for all code
- ESLint config included
- Prettier formatting applied

## 📊 Sample Data

The app ships with realistic sample data:

**Classrooms:**
- Period 3 — Biology (10th Grade, 8 students)
- AP Chemistry Block A (12th Grade, 6 students)
- English Literature — 7th (7th Grade, 6 students)

**Lessons:**
- Cell Division: Mitosis & Meiosis
- Stoichiometry: Mole Ratios

**Assignments:**
- Cell Division Short Response (graded: 8 responses)
- Mole Ratio Calculation (graded: 6 responses)
- Theme Analysis (active: 0 responses)

**Grading Data:**
- 14 total graded responses
- Scores range from 35-100
- Full feedback, strengths, weaknesses for each

Great for testing the full workflow without needing real data.

## 🤝 Contributing

Contributions welcome! Areas to focus on:

1. **LLM Integration** - Wire real Claude/GPT calls
2. **Backend** - Implement Hono routes with D1
3. **Testing** - Add unit and integration tests
4. **Features** - See Upcoming Enhancements above

## 📝 License

[Add your license here - MIT recommended]

## 👤 Author

Built for teachers who want AI-powered efficiency without complexity.

---

## ❓ FAQ

**Q: Is this production-ready?**
A: MVP is feature-complete for core use case. Best for pilot testing with teachers before full rollout.

**Q: Can I use my own LLM?**
A: Yes! The grading engine is structured for easy swapping. See `src/web/lib/grading.ts`.

**Q: What happens to my data?**
A: Currently stored locally in browser (Zustand). Deploy to get persistent D1 database.

**Q: Can students see their grades?**
A: Not yet. This is planned for v1.1. Currently teacher-only dashboard.

**Q: How do I export grades?**
A: Currently view-only. CSV/PDF export coming in v1.1.

---

**Ready to try it?** 🚀

```bash
git clone https://github.com/daveybabypirate/TeacherAREsuite.git
cd TeacherAREsuite
bun install
bun dev
```

Open http://localhost:9669 and explore the full workflow!
