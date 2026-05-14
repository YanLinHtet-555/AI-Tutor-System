# AI Tutor System

A full-stack adaptive learning platform powered by **Groq LLaMA 3.3-70B**. Students get personalized quiz generation, streaming AI tutoring, voice input, progress analytics, and a dynamically computed learning path.

---

## Table of Contents

- [AI Tutor System](#ai-tutor-system)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Tech Stack](#tech-stack)
    - [Backend](#backend)
    - [Frontend](#frontend)
  - [Architecture Overview](#architecture-overview)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Local Setup](#local-setup)
    - [Docker Setup](#docker-setup)
  - [Environment Variables](#environment-variables)
    - [Backend (`backend/.env`)](#backend-backendenv)
    - [Frontend (`frontend/.env`)](#frontend-frontendenv)
  - [Default Credentials](#default-credentials)
  - [Project Structure](#project-structure)
  - [Backend Reference](#backend-reference)
    - [API Endpoints](#api-endpoints)
      - [Auth — `/api/auth`](#auth--apiauth)
      - [Users — `/api/users`](#users--apiusers)
      - [Subjects \& Topics — `/api/subjects`](#subjects--topics--apisubjects)
      - [Quizzes — `/api/quizzes`](#quizzes--apiquizzes)
      - [Quiz Attempts — `/api/quiz-attempts`](#quiz-attempts--apiquiz-attempts)
      - [Chat — `/api/chat`](#chat--apichat)
      - [Analytics — `/api/analytics`](#analytics--apianalytics)
      - [Learning Path — `/api/learning-path`](#learning-path--apilearning-path)
    - [Key Services](#key-services)
      - [`claude_service.py`](#claude_servicepy)
      - [`quiz_service.py`](#quiz_servicepy)
      - [`grading_service.py`](#grading_servicepy)
      - [`analytics_service.py`](#analytics_servicepy)
      - [`learning_path_service.py`](#learning_path_servicepy)
    - [Database Models](#database-models)
  - [Frontend Reference](#frontend-reference)
    - [Pages](#pages)
    - [Components](#components)
      - [`ChatInput`](#chatinput)
      - [`ChatWindow` + `MessageBubble`](#chatwindow--messagebubble)
      - [`StudentContextBar` (inside `ChatPage`)](#studentcontextbar-inside-chatpage)
      - [`QuizGenerator`](#quizgenerator)
      - [`QuizRunner`](#quizrunner)
      - [`TopicCard` (learning path)](#topiccard-learning-path)
    - [State Management](#state-management)
      - [`authSlice`](#authslice)
      - [`chatSlice`](#chatslice)
  - [Adaptive Learning System](#adaptive-learning-system)
    - [Student Level Detection](#student-level-detection)
    - [EMA Mastery Scoring](#ema-mastery-scoring)
    - [Adaptive Quiz Difficulty](#adaptive-quiz-difficulty)
    - [Learning Path Algorithm](#learning-path-algorithm)
    - [Context-Aware Tutoring](#context-aware-tutoring)
  - [Chat Modes](#chat-modes)
  - [Quiz Types](#quiz-types)
  - [Responsive Layout](#responsive-layout)
  - [License](#license)

---

## Features

| Feature | Description |
|---|---|
| **Streaming AI Chat** | WebSocket-based chat with real-time token streaming from Groq LLaMA 3.3-70B |
| **4 Chat Modes** | Subject Explanation, Homework Help, Coding Assistance, Step-by-step Solving |
| **Context-Aware AI** | AI prompt dynamically includes student level, average score, streak, and weak topics |
| **Adaptive Quiz Engine** | 4 question types (MCQ, short answer, math, coding) with difficulty that adjusts to mastery |
| **EMA Mastery Tracking** | Exponential moving average mastery score per topic, updated after every quiz attempt |
| **Personalized Learning Path** | Priority-scored topic ordering based on mastery gap, prerequisite readiness, and engagement |
| **Performance Analytics** | Score trends over time, per-subject radar chart, streak tracking, weak topic identification |
| **Multi-level Curriculum** | Kid → High School → University → Graduate levels, auto-detected from subject name prefix |
| **Voice Input** | Web Speech API integration for microphone input in the chat interface |
| **JWT Authentication** | Access + refresh token pair stored in HTTP-only cookies; role-based route protection |
| **Admin Panel** | Subject and topic management for admin and teacher roles |
| **Responsive UI** | Auto-detects mobile vs desktop viewport; manual toggle to force either layout |

---

## Tech Stack

### Backend

| Layer | Technology |
|---|---|
| Framework | FastAPI 0.115 |
| Language | Python 3.12 |
| ORM | SQLAlchemy 2.0 |
| Database | PostgreSQL 16 |
| Migrations | Alembic |
| AI / LLM | Groq SDK — LLaMA 3.3-70B-Versatile |
| Auth | JWT (PyJWT), bcrypt password hashing |
| Server | Uvicorn (ASGI) |

### Frontend

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite |
| State | Redux Toolkit |
| Routing | React Router v6 |
| HTTP Client | Axios (with interceptors for token refresh) |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Tailwind CSS v3 + custom CSS |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                     │
│  Pages → Components → Redux Store → Axios / WebSocket  │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP / WebSocket
┌─────────────────────▼───────────────────────────────────┐
│               FastAPI (Uvicorn)                         │
│  Routers → Services → Models → SQLAlchemy               │
│                   │                                     │
│           Groq API (LLaMA 3.3-70B)                      │
└─────────────────────┬───────────────────────────────────┘
                      │ TCP
┌─────────────────────▼───────────────────────────────────┐
│              PostgreSQL 16                              │
└─────────────────────────────────────────────────────────┘
```

**Chat data flow:**
1. Frontend opens WebSocket to `/chat/ws/{session_id}?token=...`
2. Each message payload includes `{ content, mode }` — the active tutoring mode
3. Backend fetches student context (level, avg score, streak, weak topics) from the DB
4. Builds a dynamic system prompt and streams the response from Groq LLaMA 3.3
5. Deltas are forwarded over the WebSocket; the full response is saved to `chat_messages`

**Quiz data flow:**
1. `POST /quizzes/generate` receives topic, difficulty, question type, and count
2. `quiz_service` detects the student level and looks up current mastery
3. `claude_service` builds a type-specific prompt and calls Groq LLaMA 3.3
4. `POST /quiz-attempts` grades each answer via `grading_service`
5. Mastery score is updated with EMA: `new = 0.3 × score + 0.7 × old`

---

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 18+
- PostgreSQL 16 (or Docker)
- A [Groq API key](https://console.groq.com)

### Local Setup

**1. Clone the repository**
```bash
git clone https://github.com/your-username/AI-Tutor-System.git
cd AI-Tutor-System
```

**2. Backend**
```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Linux / macOS
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL, SECRET_KEY, GROQ_API_KEY

# Start the server (tables are created automatically on startup)
uvicorn app.main:app --reload --port 8000
```

**3. Frontend**
```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:8000/api
# VITE_WS_BASE_URL=ws://localhost:8000/api

# Start the dev server
npm run dev
```

The app is now running at **http://localhost:5173**.

---

### Docker Setup

The project ships with a `docker-compose.yml` that starts PostgreSQL, the FastAPI backend, and the Vite dev server together.

```bash
# Copy root environment file
cp .env.example .env
# Set GROQ_API_KEY in .env

docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| PostgreSQL | localhost:5432 |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/aitutor` |
| `SECRET_KEY` | JWT signing secret (min 32 chars) | `change-me-in-production` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime | `30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime | `7` |
| `GROQ_API_KEY` | Groq Cloud API key | `gsk_...` |
| `FRONTEND_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `SEED_ON_STARTUP` | Seed curriculum on first run | `true` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend REST base URL | `http://localhost:8000/api` |
| `VITE_WS_BASE_URL` | Backend WebSocket base URL | `ws://localhost:8000/api` |

---

## Default Credentials

When `SEED_ON_STARTUP=true`, the backend seeds the database with a multi-level curriculum and a default admin account.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `admin123` |

> Change the admin password before deploying to production.

---

## Project Structure

```
AI-Tutor-System/
├── docker-compose.yml
├── .env.example
│
├── backend/
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── alembic.ini
│   ├── alembic/versions/
│   └── app/
│       ├── main.py               # App factory, lifespan, CORS, router registration
│       ├── config.py             # Pydantic settings (env vars)
│       ├── database.py           # SQLAlchemy engine and session factory
│       ├── dependencies.py       # get_current_user, require_role, token helpers
│       ├── seed.py               # Curriculum seeding
│       ├── models/
│       │   ├── user.py
│       │   ├── subject.py        # Subject, Topic
│       │   ├── quiz.py
│       │   ├── quiz_attempt.py   # QuizAttempt, QuizAnswer
│       │   ├── chat.py           # ChatSession, ChatMessage
│       │   └── learning_path.py  # UserTopicMastery, LearningPathItem
│       ├── schemas/              # Pydantic request / response models
│       ├── routers/
│       │   ├── auth.py
│       │   ├── users.py
│       │   ├── subjects.py
│       │   ├── quiz.py
│       │   ├── quiz_attempt.py
│       │   ├── chat.py           # WebSocket + REST session endpoints
│       │   ├── analytics.py
│       │   └── learning_path.py
│       ├── services/
│       │   ├── auth_service.py
│       │   ├── claude_service.py       # Groq prompt building + streaming
│       │   ├── quiz_service.py         # Adaptive difficulty + generation
│       │   ├── grading_service.py      # Per-type answer grading
│       │   ├── chat_service.py         # Session and message CRUD
│       │   ├── analytics_service.py    # Score aggregation + streak
│       │   └── learning_path_service.py# Priority scoring algorithm
│       └── utils/
│           ├── jwt.py
│           └── exceptions.py
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx               # Router, ProtectedRoute, auth init
        ├── index.css             # Tailwind + global design tokens
        ├── api/
        │   ├── client.js         # Axios instance + 401 retry interceptor
        │   ├── auth.js
        │   ├── chat.js
        │   ├── quiz.js
        │   ├── analytics.js
        │   ├── learningPath.js
        │   └── subjects.js
        ├── store/
        │   ├── store.js
        │   ├── authSlice.js      # user, accessToken, initialized
        │   └── chatSlice.js      # sessions, messages, streaming state
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useChatSocket.js  # WebSocket connection + streaming dispatch
        │   └── useSpeech.js      # Web Speech API (STT)
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── ChatPage.jsx      # Chat + StudentContextBar
        │   ├── QuizPage.jsx
        │   ├── AnalyticsPage.jsx
        │   ├── LearningPathPage.jsx
        │   └── AdminPage.jsx
        └── components/
            ├── layout/
            │   ├── Layout.jsx          # Responsive wrapper, auto mobile/desktop detect
            │   ├── Navbar.jsx          # View toggle, Groq badge, user info
            │   ├── Sidebar.jsx         # Collapse (desktop) / overlay (mobile)
            │   └── ProtectedRoute.jsx
            ├── auth/
            │   ├── LoginForm.jsx
            │   └── RegisterForm.jsx
            ├── chat/
            │   ├── ChatWindow.jsx
            │   ├── MessageBubble.jsx   # Markdown rendering
            │   ├── ChatInput.jsx       # Mode selector + voice + textarea
            │   └── SessionList.jsx
            ├── quiz/
            │   ├── QuizGenerator.jsx
            │   ├── QuizRunner.jsx
            │   └── QuizReview.jsx
            ├── analytics/
            │   ├── PerformanceSummary.jsx
            │   ├── ScoreLineChart.jsx
            │   └── SubjectRadarChart.jsx
            └── learning-path/
                └── TopicCard.jsx
```

---

## Backend Reference

### API Endpoints

#### Auth — `/api/auth`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/register` | Create a new user account | No |
| `POST` | `/login` | Login; sets httpOnly cookie tokens | No |
| `POST` | `/refresh` | Exchange refresh token for new access token | Cookie |
| `DELETE` | `/logout` | Clear auth cookies | Cookie |

#### Users — `/api/users`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/me` | Current user profile | Yes |
| `PATCH` | `/me` | Update profile | Yes |

#### Subjects & Topics — `/api/subjects`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/` | List all subjects with nested topics | Yes |
| `POST` | `/` | Create a subject | Admin / Teacher |
| `DELETE` | `/{id}` | Delete a subject | Admin |
| `POST` | `/{id}/topics` | Add a topic to a subject | Admin / Teacher |

#### Quizzes — `/api/quizzes`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/generate` | Generate a quiz (AI-powered, adaptive difficulty) | Yes |
| `GET` | `/` | List the user's quizzes | Yes |
| `GET` | `/{id}` | Get a quiz with all questions | Yes |

**`POST /generate` request body:**
```json
{
  "topic_id": 5,
  "difficulty": "medium",
  "question_count": 5,
  "question_type": "mcq"
}
```

`question_type` accepts: `mcq`, `short_answer`, `math`, `coding`

#### Quiz Attempts — `/api/quiz-attempts`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/` | Submit answers; returns score + grading detail | Yes |
| `GET` | `/` | List the user's attempt history | Yes |

#### Chat — `/api/chat`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/sessions` | List chat sessions | Yes |
| `POST` | `/sessions` | Create a new chat session | Yes |
| `GET` | `/sessions/{id}` | Get session with full message history | Yes |
| `DELETE` | `/sessions/{id}` | Delete a session | Yes |
| `WS` | `/ws/{session_id}?token=...` | Streaming chat WebSocket | Token param |

**WebSocket message format (client → server):**
```json
{ "content": "Explain recursion", "mode": "step_by_step" }
```

**WebSocket message format (server → client):**
```json
{ "type": "delta", "content": "Recursion is..." }
{ "type": "done", "input_tokens": 120, "output_tokens": 340 }
```

#### Analytics — `/api/analytics`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/me` | Performance summary (scores, mastery, streak) | Yes |
| `GET` | `/students/{id}` | Same for a specific student | Teacher / Admin |

#### Learning Path — `/api/learning-path`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/me` | Current personalized learning path | Yes |
| `POST` | `/recalculate` | Recompute path with latest mastery data | Yes |

---

### Key Services

#### `claude_service.py`

Handles all Groq LLaMA 3.3-70B interactions.

**`stream_tutor_response(messages, topic_name, mode, student_context)`**
Builds a dynamic system prompt from four layers — student profile, performance context, engagement context, mode-specific instructions — then streams the LLM response token by token as an async generator.

**`generate_quiz_questions(topic_name, subject_name, difficulty, count, type)`**
Builds a type-specific structured prompt and returns a parsed JSON array of questions.

**`_build_system_prompt(topic_name, mode, student_context)`**
Assembles the complete system prompt. Example layers included:
- `"You are tutoring a high school student (ages 13–18)..."`
- `"Performance: The student is making steady progress (avg quiz score: 64%)."`
- `"Engagement: Active for 4 consecutive days."`
- `"Weak areas needing extra attention: Algebra, Trigonometry."`
- `"Active mode — Step-by-step Solving: Break every solution into numbered steps..."`

#### `quiz_service.py`

- Reads `UserTopicMastery` to determine current mastery score
- Overrides the requested difficulty based on mastery thresholds (see [Adaptive Quiz Difficulty](#adaptive-quiz-difficulty))
- Calls `claude_service.generate_quiz_questions` with the resolved level and difficulty

#### `grading_service.py`

| Question type | Grading method |
|---|---|
| MCQ | Exact integer index comparison |
| Math | Numeric extraction + tolerance matching |
| Short answer | Key concept keyword presence check |
| Coding | AST parse check + key concept matching |

#### `analytics_service.py`

Returns a single summary dict containing:
- `overall_avg_score` — mean of all quiz scores
- `current_streak_days` — consecutive days with at least one attempt
- `by_subject` — per-subject average score and attempt count
- `by_topic` — EMA mastery per topic, ascending (weakest first)
- `score_over_time` — daily average scores for the line chart

#### `learning_path_service.py`

Priority score formula per topic:

```
priority = 0.4 × mastery_gap_score      # (100 − mastery) / 100
         + 0.3 × prerequisite_score     # parent topic mastery / 100
         + 0.2 × engagement_score       # normalized attempt count
         + 0.1 × trend_score            # recent score improvement rate
```

Topics are sorted descending by priority. Those with unmet prerequisites are moved to the end.

---

### Database Models

| Model | Table | Key Fields |
|---|---|---|
| `User` | `users` | id, email, username, hashed_password, role, is_active |
| `Subject` | `subjects` | id, name, description, created_by_id |
| `Topic` | `topics` | id, subject_id, name, order_index, parent_topic_id |
| `Quiz` | `quizzes` | id, topic_id, questions (JSON), difficulty, question_type |
| `QuizAttempt` | `quiz_attempts` | id, quiz_id, user_id, score, time_taken_seconds, submitted_at |
| `QuizAnswer` | `quiz_answers` | id, attempt_id, question_index, selected_option, is_correct |
| `ChatSession` | `chat_sessions` | id, user_id, topic_id, title |
| `ChatMessage` | `chat_messages` | id, session_id, role, content, input_tokens, output_tokens |
| `UserTopicMastery` | `user_topic_mastery` | id, user_id, topic_id, mastery_score, attempt_count |
| `LearningPathItem` | `learning_path_items` | id, user_id, topic_id, recommended_order, reason |

---

## Frontend Reference

### Pages

| Page | Route | Description |
|---|---|---|
| `LoginPage` | `/login` | Email + password sign-in |
| `RegisterPage` | `/register` | Account creation |
| `DashboardPage` | `/dashboard` | Welcome + quick-access feature cards |
| `ChatPage` | `/chat`, `/chat/:id` | Session list + streaming chat interface |
| `QuizPage` | `/quiz` | Quiz generator → runner → review flow |
| `AnalyticsPage` | `/analytics` | Score line chart, subject radar chart, summary cards |
| `LearningPathPage` | `/learning-path` | Ordered topic cards with mastery bars |
| `AdminPage` | `/admin` | Subject / topic CRUD (admin + teacher only) |

### Components

#### `ChatInput`

- **Mode selector**: four pill buttons (Explain / Homework / Coding / Step-by-step) above the text area; active mode highlighted with dark slate gradient
- **Voice input**: toggles Web Speech API STT; mic icon turns red while recording
- **Auto-resize textarea**: expands up to 120px as the user types
- Calls `onSend(text, mode)` — mode is forwarded in the WebSocket JSON payload

#### `ChatWindow` + `MessageBubble`

- Receives streamed delta tokens via Redux (`appendDelta` action) from `useChatSocket`
- `MessageBubble` renders assistant content as markdown (code blocks, headers, lists)
- Streaming indicator shown while `isStreaming === true` in Redux

#### `StudentContextBar` (inside `ChatPage`)

Thin strip above the active chat window showing what the AI knows about the student:
- Level badge (Kid / High School / University / Graduate)
- Average quiz score percentage
- Streak flame icon and count (shown only if ≥ 2 days)
- Weak topic count (topics with mastery < 60%)

#### `QuizGenerator`

- Fetches subjects and topics from `/api/subjects`
- Lets the user pick question type and count
- Difficulty is a suggestion — the backend overrides it based on current mastery

#### `QuizRunner`

- Renders questions by type: radio buttons (MCQ), textarea (short answer / math), code editor (coding)
- Timer starts from the first question; total elapsed time is submitted with the attempt

#### `TopicCard` (learning path)

- Shows topic name, subject, and a colour-coded mastery progress bar
  - Green ≥ 70% / Amber ≥ 40% / Red < 40%
- Level badge (Kid / High School / University / Graduate) from subject prefix
- Locked and greyed out if prerequisite mastery is insufficient
- **Practice** button → `/quiz?topic_id=...` | **Explain** button → `/chat?topic_id=...`

### State Management

#### `authSlice`

```
{ user: null | UserObject, accessToken: null | string, initialized: boolean }
```

- `initAuth` — reads token from storage, calls `/users/me`, populates user state
- `logout` — clears state, calls `/auth/logout`

#### `chatSlice`

```
{
  sessions: [],
  activeSessionId: null,
  messagesBySession: {},
  isStreaming: false,
  streamingContent: ''
}
```

- `appendDelta` — appends a streamed token to `streamingContent`
- `commitStream` — moves `streamingContent` into `messagesBySession` as a completed assistant message
- `addMessage` — optimistic insert of the user's message before the server round-trip

---

## Adaptive Learning System

### Student Level Detection

The backend detects the student's level from the **subject name prefix**:

| Subject name starts with | Detected level | Prompt style |
|---|---|---|
| `Kid ` | `kid` | Elementary school (ages 5–12), very simple language |
| `High School ` | `high_school` | High school (ages 13–18), moderate technical depth |
| `University ` | `university` | Undergraduate, standard technical terminology |
| *(anything else)* | `graduate` | Graduate / researcher, advanced and rigorous |

This level is used in both quiz generation prompts and AI chat system prompts.

### EMA Mastery Scoring

After every quiz attempt, the topic's mastery score is updated with an **Exponential Moving Average**:

```
new_mastery = 0.3 × attempt_score + 0.7 × current_mastery
```

This smooths out single bad attempts while still tracking genuine improvement over time. Initial mastery is 0. A perfect score on a first attempt yields a mastery of 30 — reflecting that one data point is not enough to confirm mastery.

### Adaptive Quiz Difficulty

When a student requests a quiz, the backend reads their current mastery for that topic and may override the requested difficulty:

| Mastery score | Overridden difficulty |
|---|---|
| < 30% | `easy` |
| 30% – 75% | as requested |
| > 75% | `hard` |

This keeps students challenged at the appropriate level automatically.

### Learning Path Algorithm

`learning_path_service.py` scores every topic in the curriculum with a weighted formula:

| Component | Weight | Logic |
|---|---|---|
| **Mastery gap** | 40% | `(100 − mastery) / 100` — prioritises weaker topics |
| **Prerequisite readiness** | 30% | Parent topic mastery ÷ 100 — only push topics the student is ready for |
| **Engagement** | 20% | Normalized attempt count — favours topics the student has already started |
| **Score trend** | 10% | Recent score improvement — rewards upward momentum |

Topics are sorted descending by priority. Topics with unmet prerequisites are moved to the end and displayed as locked.

### Context-Aware Tutoring

On every chat message, the backend builds fresh student context with three targeted SQL queries:

1. **Level** — detected from the session's topic → subject name prefix
2. **Average score** — `AVG(score)` aggregate over all `quiz_attempts`
3. **Streak** — count of consecutive days with at least one quiz attempt (scanning the last 30 days)
4. **Weak topics** — up to 5 topics with `mastery_score < 60`, ordered by mastery ascending

All four signals are injected into the LLM system prompt, automatically calibrating the AI's vocabulary, explanation depth, encouragement level, and example complexity to each individual student.

---

## Chat Modes

The student selects a mode in the chat input bar. It is included in the WebSocket message payload and injected into the LLM system prompt.

| Mode | Icon | AI behaviour |
|---|---|---|
| **Explain** | BookOpen | Structured explanations with analogies; comprehension check after each concept |
| **Homework** | ClipboardList | Hints before full answers; scaffolds independent reasoning step by step |
| **Coding** | Code2 | Code blocks with plain-English explanations; teaches best practices alongside fixes |
| **Step-by-step** | ListOrdered | Numbered steps with explicit WHY reasoning; method summary at the end |

---

## Quiz Types

| Type | Student input | Grading |
|---|---|---|
| **MCQ** | 4-option radio button | Exact index match |
| **Short Answer** | Free text | Key concept keyword presence check |
| **Math** | Free text | Numeric extraction + tolerance matching |
| **Coding** | Code editor | AST parse check + key concept matching |

All question types are generated by Groq LLaMA 3.3-70B from a type-specific structured prompt and returned as a JSON array with fields appropriate to the type (options, steps, starter_code, key_concepts, explanation, etc.).

---

## Responsive Layout

The layout auto-detects viewport width on load and on every resize event.

| Viewport | Sidebar behaviour |
|---|---|
| ≥ 768px (desktop) | Collapses into the flex flow; content area expands to fill the space |
| < 768px (mobile) | Fixed overlay from the left with a blurred backdrop |

The **Desktop / Mobile** toggle in the Navbar lets users manually force either layout regardless of actual viewport width. An amber **forced · reset** badge appears when a forced mode is active; clicking it returns to auto-detection.

On mobile, navigating to any route automatically closes the sidebar.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
