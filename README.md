# InterviewPocket 🚀
> Your Technical Knowledge. One Place. Always Ready.

**InterviewPocket** is an enterprise-grade full-stack technical interview preparation platform designed to help software engineers master foundational and advanced computer science topics, structured revision notes, curated interview questions, and interactive quizzes.

---

## 🌟 Key Features

### 1. Multi-Subject Learning Platform
- **Core Java Curriculum**:
  - **18 Comprehensive Modules** covering **130 Topics**.
  - From JVM internals, Memory Architecture, OOP, Exception Handling, Multithreading, Collections Framework, to Java 8 Streams and Lambdas.
- **Frontend & React Curriculum**:
  - **4 In-Depth Modules** covering **22 Topics**:
    1. HTML5 Architecture & Forms (Topics 201–203)
    2. Modern CSS & Responsive Layouts (Topics 204–208)
    3. JavaScript Core & ES6+ (Topics 209–216)
    4. Modern React & State Management (Topics 217–222, including React Router & API Integration)

### 2. Standardized 13-Section Canonical Notes Structure
Every topic follows a consistent, high-yield educational structure:
1. Definition & Core Meaning
2. Simple Explanation & Analogies
3. Why is it Needed?
4. How Does it Work?
5. Important Concepts & Architecture
6. Real-World Applications
7. Code Examples & Best Practices
8. Internal Working & Engine Mechanics
9. Advantages and Disadvantages
10. Important Differences & Comparisons
11. Common Interview Tricky Questions
12. Recruiter & Interview-Ready Answer
13. Quick Revision Points

### 3. Interactive Student Interfaces (Three-Card Workflow)
- **📖 Notes Reader**: Table of contents navigation, reading progress tracking, formatted code snippets, and mark as completed.
- **🎯 Curated Interview Practice**: Filterable by difficulty (*Beginner*, *Intermediate*, *Advanced*, *Tricky & Edge Cases*), reveal answer toggle, practice tracker, and source citations.
- **🏆 Knowledge Check Quiz**: 4-option randomized MCQs, shuffled options, instant explanations, timer, score calculation, and attempt history.

### 4. AI-Powered RAG Pipeline (Pilot for Frontend)
- **Approved Notes → Semantic Chunking → 384-D Vector Embeddings → Similarity Retrieval → Grounded LLM Generation → Strict Validation → MySQL Persistence**.
- Automatic duplicate detection and similarity checking.
- Admin review & approval workflow (`PENDING_REVIEW` -> `APPROVED` / `REJECTED`).
- Automated 10-scenario verification suite verifying retrieval isolation, question grounding, MCQ structure, and failure handling.

---

## 🛠️ Architecture & Tech Stack

### Backend
- **Framework**: Spring Boot 3.3.4
- **Language**: Java 21 (LTS)
- **Security**: Spring Security 6 with JWT (JSON Web Tokens)
- **ORM / Persistence**: Spring Data JPA & Hibernate
- **Database**: MySQL 8.0
- **Vector Search**: Custom cosine similarity engine over 384-dimensional dense semantic embeddings (`rag_note_chunks`)

### Frontend
- **Framework**: React 18 + Vite
- **Routing**: React Router v6 (Nested routes, layout wrappers, protected guards)
- **Styling**: Bootstrap 5 + custom dark/light theme variables
- **Icons**: React Icons (FontAwesome, Feather, SimpleIcons)

---

## 🚀 Getting Started

### Prerequisites
- **Java**: JDK 21+
- **Maven**: 3.8+
- **Node.js**: v18+
- **MySQL Server**: 8.0+

### 1. Database Setup
Create the MySQL database:
```sql
CREATE DATABASE interviewpocket_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update your database credentials in `interviewpocket-backend/src/main/resources/application.properties` if different from default:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/interviewpocket_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&characterEncoding=UTF-8
spring.datasource.username=root
spring.datasource.password=root
```

### 2. Backend Startup
```bash
cd interviewpocket-backend
mvn clean package -DskipTests
java -jar target/interviewpocket-backend-1.0.0.jar
```
*Backend runs on `http://localhost:8080`.*

### 3. Frontend Startup
```bash
cd interviewpocket-frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

---

## 👥 Default Credentials
- **Admin**: `admin@interviewpocket.com` / `admin123`

- **Student**: `student@interviewpocket.com` / `student123`

---

## 📄 License
This project is proprietary and developed for interview preparation excellence.

































# InterviewPocket 🚀
> **Your Technical Knowledge. One Place. Always Ready.**

**InterviewPocket** is an enterprise-grade full-stack technical interview preparation platform. It empowers software engineering candidates to master core architecture, deep runtime mechanics, tricky traps, and realistic interview assessments across modern backend and frontend stacks.

---

## 🎨 Visual Identity & Color Theme
InterviewPocket is designed with an executive **Premium Navy Blue + Royal Gold** theme:

| Element | Color | HEX | Usage |
|---|---|---|---|
| **Primary** | Deep Navy | `#14213D` | Headers, primary buttons, avatars, brand logo |
| **Secondary** | Royal Blue | `#1D3557` | Secondary buttons, progress bars, active nav accents |
| **Accent** | Royal Gold | `#D4A017` | Highlights, important badges, live indicators |
| **Background (Light)** | Warm White | `#F8F7F2` | Clean, readable workspace background |
| **Cards (Light)** | Pure White | `#FFFFFF` | Structured cards with subtle shadows |
| **Background (Dark)** | Midnight Slate | `#0F172A` | Eye-strain reducing dark mode |
| **Cards (Dark)** | Charcoal Slate | `#1E293B` | Modern cards in dark theme |
| **Success** | Forest Green | `#2E8B57` | Passed quizzes, active connections |
| **Danger** | Soft Red | `#DC5353` | Errors, incorrect answers, recording alerts |

---

## 🌟 Core Modules & Platform Features

### 1. Multi-Subject Curriculum & 13-Section Canonical Notes
- **Core Java Curriculum**:
  - **18 In-Depth Modules** covering **130 Topics** (520 Q&As).
  - Internal JVM memory architecture (Heap, Metaspace, Stack), GC algorithms (G1, ZGC), classloaders, multithreading, synchronization locks, Collections Framework, and Java 8–21 Streams.
- **Frontend Engineering Curriculum**:
  - **4 In-Depth Modules** covering **22 Topics** (88 Q&As):
    1. HTML5 Architecture, Semantic Tags & Forms
    2. Modern CSS3 Flexbox, Grid Systems & Responsive Breakpoints
    3. JavaScript Core, ES6+, Event Loop, Closures & Promises
    4. Modern React 18, Virtual DOM, Hooks, Context API & React Router v6
- **Standardized 13-Section Analytical Notes Structure**:
  Every topic is written with zero generic filler, covering definitions, architecture diagrams, internal execution lifecycle, code snippets, advantages/disadvantages, tricky interview traps, and a recruiter-ready executive summary.

---

### 2. Curated Q&As & Knowledge Check Quizzes
- **Curated Interview Practice**: Filterable by difficulty (*Beginner*, *Intermediate*, *Advanced*, *Tricky Traps*), toggleable answers, and citations.
- **Randomized Knowledge Check Quizzes**:
  - Shuffled multiple-choice questions with 4 randomized distractors.
  - Immediate conceptual explanation for every selected option.
  - Live session timer, score calculation, pass/fail grading, and past attempt history.

---

### 3. Google Gemini AI Quiz Integration (with Automatic 10–15 DB Fallback)
- **Connect Gemini API Key**:
  - 100% client-side connection directly from the browser to Google's official endpoint.
  - Stored only in the user's `localStorage` (`interviewpocket_gemini_key`) — never sent to intermediate servers.
  - Supports both traditional keys (`AIzaSy...`) and Google's newer Authorization keys (`AQ...`).
- **Dynamic Model Auto-Discovery**:
  - Probes `ModelService.ListModels` to automatically detect supported models.
  - Automatic fallback matrix: `gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-1.5-flash` → `gemini-pro`.
- **Zero-Failure Database Fallback**:
  - If a key is not entered or if Google API limits are reached, the system smoothly loads **10–15 verified questions** directly from MySQL so student practice is never interrupted.

---

### 4. AI Virtual Mock Interview System (Face-to-Face Simulation)
A realistic, face-to-face video mock interview experience:
- **Interview Configuration Page (`/mock-interview`)**:
  - Customize by **Job Role** (*Java Developer*, *Full Stack Developer*, *Frontend Developer*, *React Developer*, *Backend Developer*, *Software Engineer*).
  - Customize by **Experience** (*Fresher*, *0–1 Year*, *1–2 Years*).
  - Customize by **Type** (*Technical*, *HR*, *Mixed*, *Project-Based*).
  - Customize by **Difficulty** (*Beginner*, *Intermediate*, *Advanced*).
  - Customize by **Technology** (*Core Java*, *Advanced Java*, *Spring Boot*, *Hibernate*, *MySQL*, *HTML*, *CSS*, *JavaScript*, *React*, *DSA*).
  - Customize by **Duration** (*10m*, *15m*, *30m*, *45m*).
- **Pre-Flight Hardware & Local AI Checks**:
  - Live webcam and microphone permission checks using the browser's `navigator.mediaDevices.getUserMedia` API.
  - Separate backend health check for the local **Ollama** AI engine on port `11434`.
- **Virtual Interview Room (`/mock-interview/room/:id`)**:
  - **AI Interviewer Feed**: 2D animated avatar (*Sarah Jenkins*) with mouth movement and audio waveform animations synced to voice output.
  - **Speech Synthesis (TTS)**: Spoken voice output of interview questions with replay and mute controls.
  - **Student Webcam Feed**: Live camera preview with Camera ON/OFF and Mic Mute/Unmute toggles.
  - **Speech Recognition (STT)**: Real-time voice answer transcription via Web Speech API (`SpeechRecognition`).
  - **Text-Answer Fallback**: Multi-line editor allowing students to type answers directly if speech recognition or microphone is unavailable.
  - **Session Management**: Live countdown timer, question progression, pause/resume state transitions, and confirmation dialogs.
  - **MySQL Persistence**: Full session state, questions asked, transcripts, input methods, and timestamps stored in MySQL.

---

### 5. Enterprise Security & Authentication
- Stateless token-based security powered by **Spring Security 6** and **JWT (JJWT 0.12.5)**.
- Passwords securely hashed with **BCrypt**.
- **Google Sign-In / OAuth Integration**: Seamless popup flow with token validation and custom password setup.
- Strict student isolation: All mock interviews and quiz attempts are bound to the authenticated user from the Spring Security context (`@AuthenticationPrincipal`).

---

## 🏗️ Architecture & Technology Stack

```mermaid
flowchart TD
    subgraph Client["Frontend (React 18 + Vite)"]
        UI["Bootstrap 5 + Lucide React + Theme Engine"]
        Speech["Web Speech API (STT & TTS) + MediaDevices"]
        GeminiClient["Gemini Quiz Service (Browser-to-Google)"]
    end

    subgraph Server["Backend (Spring Boot 3.3.4 + Java 21)"]
        Security["Spring Security 6 + JWT Filter"]
        REST["REST Controllers (/api/auth, /api/subjects, /api/quizzes, /api/mock-interviews)"]
        OllamaSvc["Ollama Local AI Service (Port 11434)"]
        JPA["Spring Data JPA + Hibernate ORM"]
    end

    subgraph Database["Database (MySQL 8.0)"]
        DB[(interviewpocket_db: 24 Tables)]
    end

    Client <-->|REST API + Bearer JWT| Server
    GeminiClient <-->|HTTPS REST| GoogleAI["Google Gemini API"]
    Server <-->|HTTP REST| OllamaEngine["Local Ollama Engine"]
    Server <-->|JDBC| Database
```

### Backend Specifications
- **Java**: Version 21 (LTS)
- **Framework**: Spring Boot 3.3.4
- **Security**: Spring Security 6.x + JJWT 0.12.5
- **ORM**: Spring Data JPA with Hibernate 6.5
- **Database**: MySQL 8.0 Community Server

### Frontend Specifications
- **Framework**: React 18.3
- **Build Tool**: Vite 5.4
- **Routing**: React Router v6.28
- **Styling**: Bootstrap 5.3 + Custom CSS Variables
- **Icons**: Lucide React & React Icons
- **Browser APIs**: Web Speech API (`SpeechRecognition`, `SpeechSynthesis`), MediaDevices API (`getUserMedia`)

---

## 🗄️ Database Schema (MySQL 8.0)

The MySQL database (`interviewpocket_db`) contains **24 structured relational tables**:

```
+--------------------------------------+
| Tables in interviewpocket_db         |
+--------------------------------------+
| animation_frames                     |
| bookmarks                            |
| email_verification_otps              |
| interview_questions                  |
| mock_interview_answers               |
| mock_interview_evaluations           |
| mock_interview_feedback              |
| mock_interview_questions             |
| mock_interviews                      |
| modules                              |
| note_sections                        |
| notes                                |
| quiz_attempts                        |
| quiz_options                         |
| quiz_questions                       |
| quizzes                              |
| rag_note_chunks                      |
| roles                                |
| subjects                             |
| topic_progress                       |
| topics                               |
| user_question_status                 |
| user_roles                           |
| users                                |
| visual_animations                    |
+--------------------------------------+
```

### Mock Interview Entity Relationships
```mermaid
erDiagram
    users ||--o{ mock_interviews : "owns"
    mock_interviews ||--o{ mock_interview_questions : "contains"
    mock_interviews ||--o{ mock_interview_answers : "records"
    mock_interviews ||--o| mock_interview_evaluations : "evaluated_by"
    mock_interview_evaluations ||--o{ mock_interview_feedback : "generates"
    mock_interview_questions ||--o| mock_interview_answers : "answered_in"
```

---

## 📡 REST API Reference

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new student account |
| `POST` | `/api/auth/login` | Public | Authenticate with email/username & password, returns JWT |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current authenticated student profile |
| `GET` | `/api/auth/google-status` | Public | Check Google OAuth configuration status |
| `POST` | `/api/auth/google` | Public | Authenticate with Google credential token |
| `POST` | `/api/auth/google-set-password` | Public | Set account password for Google-authenticated users |

### 2. Subjects, Modules & Topics (`/api/subjects`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/subjects` | Authenticated | List all curriculum subjects |
| `GET` | `/api/subjects/{slug}` | Authenticated | Get subject details, modules, and topics |
| `GET` | `/api/subjects/{id}/topics` | Authenticated | List topics belonging to a subject |
| `GET` | `/api/topics/{id}/notes` | Authenticated | Retrieve 13-part analytical notes for a topic |
| `GET` | `/api/topics/{id}/questions` | Authenticated | Retrieve curated technical interview Q&As |

### 3. Practice Quizzes (`/api/quizzes`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/quizzes/generate` | Authenticated | Generate randomized 10–15 question quiz session |
| `POST` | `/api/quizzes/questions/{id}/check`| Authenticated | Check single answer with instant explanation |
| `POST` | `/api/quizzes/submit` | Authenticated | Submit complete quiz attempt and update progress |
| `GET` | `/api/quizzes/attempts/user/{userId}`| Authenticated | Retrieve past quiz attempt history |

### 4. Virtual Mock Interviews (`/api/mock-interviews`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/mock-interviews/status` | Public | Probes Ollama engine status on `localhost:11434` |
| `POST` | `/api/mock-interviews/start` | Authenticated | Creates a new mock interview session for current student |
| `GET` | `/api/mock-interviews/{id}` | Authenticated | Retrieves interview session details and current question |
| `POST` | `/api/mock-interviews/{id}/answers` | Authenticated | Submits student answer (voice transcript or text fallback) |
| `PUT` | `/api/mock-interviews/{id}/status` | Authenticated | Transitions status (`PAUSED`, `IN_PROGRESS`, `COMPLETED`) |
| `GET` | `/api/mock-interviews/history` | Authenticated | Retrieves past mock interviews for current student |

---

## ⚡ Getting Started & Running Locally

### Prerequisites
- **Java Development Kit**: JDK 21+
- **Apache Maven**: 3.8+
- **Node.js**: v18+ or v20+
- **MySQL Server**: 8.0+

### 1. Database Configuration
Ensure MySQL is running on `localhost:3306`, then create the database:
```sql
CREATE DATABASE IF NOT EXISTS interviewpocket_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Verify your credentials in `interviewpocket-backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/interviewpocket_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&characterEncoding=UTF-8
spring.datasource.username=root
spring.datasource.password=root
spring.jpa.hibernate.ddl-auto=update
```

### 2. Start Spring Boot Backend
```powershell
cd d:\InterviewPocket\interviewpocket-backend
mvn clean package -DskipTests
java -jar target/interviewpocket-backend-1.0.0.jar
```
*Backend runs on: `http://localhost:8080`.*

### 3. Start React + Vite Frontend
```powershell
cd d:\InterviewPocket\interviewpocket-frontend
npm install
npm run dev
```
*Frontend runs on: `http://localhost:3000`.*

### 4. Optional: Start Local Ollama AI Engine (For Phase 2)
To enable local AI inference without cloud subscriptions:
```bash
ollama run llama3.2
```
*Ollama listens on: `http://localhost:11434`.*

---

## 👥 Default Credentials

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@interviewpocket.com` | `AdminPassword123!` | Full Admin Dashboard, MCQ Creator, Approval |
| **Developer** | `dev@interviewpocket.com` | `DevPassword123!` | Curriculum Manager |
| **Student (Self-register)** | Any email | Custom password | Notes, Quizzes, AI Quizzes, Mock Interviews |

---

## 📄 License & Attribution
InterviewPocket is developed for high-yield software engineering interview preparation and technical revision. Built with React, Spring Boot, MySQL, and Lucide React.

