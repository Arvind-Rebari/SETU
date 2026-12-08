# SETU — Connected Care, Made Simple

**An AI-assisted clinic referral and clinical handover coordination platform.**

SETU is a development prototype designed to help clinics coordinate patient referrals, organise handover information, communicate about referrals, and track follow-up work across participating clinics.

> **Product principle:** AI assists. Human verifies. Doctor decides.

SETU is a referral-coordination tool, not an autonomous diagnostic or treatment system. AI-generated content is a draft for human review and must never replace a qualified healthcare professional's judgement.

## Project status

SETU is under active development. The current repository contains a React frontend and an Express/SQLite backend. Some navigation areas and production capabilities are not yet implemented. See [Roadmap](#roadmap) for planned work.

**Development/demo use only:** use fictional test records. Do not upload real patient information or deploy this prototype for clinical use. Authentication, role-based authorisation, consent management, audit controls, and a full security review are required before any real patient-data use.

## Current modules

The current codebase includes these application areas:

- **Dashboard** — overview of patient and referral activity.
- **Patients** — patient record listing and management UI.
- **Referrals** — referral listing and status workflow UI.
- **Nearby Clinics** — clinic discovery and location-related UI.
- **Appointments** — appointment management UI and API routes.
- **Messages** — clinic communication UI and API routes.
- **AI Assistant** — Groq-powered administrative assistance endpoint with safety instructions and a human-verification disclaimer.

The Analytics and Settings navigation entries are present, but should be treated as planned/incomplete areas until their workflows are implemented.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript, CSS, Lucide React |
| Backend | Node.js, Express 5 (CommonJS) |
| Database | SQLite with `better-sqlite3` |
| AI service | Groq Chat Completions API (server-side request) |
| Configuration | `dotenv` |

## Architecture

```mermaid
flowchart TD
    U[Clinic staff / clinician] --> FE[React + Vite frontend]
    FE -->|HTTP JSON requests| API[Express API]
    API --> P[Patient routes and controllers]
    API --> R[Referral routes and controllers]
    API --> C[Clinic routes and controllers]
    API --> A[Appointment routes and controllers]
    API --> M[Message routes and controllers]
    API --> AI[AI assistant route and controller]
    P --> DB[(SQLite database)]
    R --> DB
    C --> DB
    A --> DB
    M --> DB
    AI --> G[Groq API]
```

## Repository structure

```text
SETU/
├── backend/
│   ├── config/          # SQLite connection
│   ├── controllers/     # API request handlers
│   ├── migrations/      # Database schema/data migrations
│   ├── models/          # Database queries and data access
│   ├── routes/          # Express route definitions
│   ├── .env.example     # Backend environment template
│   └── server.js        # Express application entry point
├── frontend/
│   ├── public/          # Static assets and icons
│   └── src/
│       ├── pages/       # Application page components
│       ├── assets/      # Frontend images/assets
│       ├── App.jsx
│       └── main.jsx
├── README.md
└── SETU_Full_Product_Blueprint_and_AI_Prompt_Pack.docx
```

## Run locally

### Prerequisites

- Node.js (use a current LTS release)
- npm
- Git
- A Groq API key only if you want to use the live AI Assistant

### 1. Clone the repository

```bash
git clone https://github.com/Arvind-Rebari/SETU.git
cd SETU
```

If your local clone checks out a different branch, switch to the repository's default branch:

```bash
git switch master
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a file named `.env` inside the `backend` folder. Add your Groq key:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

Keep `.env` private. Never commit API keys or other secrets. The AI Assistant returns a configuration message when `GROQ_API_KEY` is not set.

Start the backend from the `backend` folder:

```bash
node server.js
```

The API runs at `http://localhost:5000`.

The SQLite database file is created automatically at `backend/data/setu.sqlite` when the backend starts. Local database files are ignored by Git.

### 3. Configure and start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`. The backend CORS configuration currently permits `http://localhost:5173` and `http://localhost:5174`.

### 4. Build the frontend

From the `frontend` folder:

```bash
npm run build
```

## API overview

The backend currently mounts these route groups:

| Base path | Current purpose |
|---|---|
| `/api/patients` | List, retrieve, and create patient records |
| `/api/referrals` | List, retrieve, create, and update referral status |
| `/api/clinics` | List/retrieve clinics and update clinic locations |
| `/api/appointments` | List, retrieve, create, update status, and remove appointments |
| `/api/messages` | Retrieve messages, send messages, mark messages read, and get unread counts |
| `/api/ai/chat` | Send a text prompt to the AI assistant |

The root endpoint `GET /` returns a backend health/status message. Check the route files and controllers for the exact request and response fields before integrating another client.

## Product principles and safety

- AI output must be clearly identified as AI-generated draft content.
- A qualified healthcare professional must verify clinical information.
- The application must not diagnose, prescribe, or independently decide clinical urgency.
- Missing information must be identified, not invented.
- Patient records must only be visible to authorised users once access control is implemented.
- Real patient data must not be used in this development prototype.

## Roadmap

- [ ] Add authentication, sessions, and role-based access control.
- [ ] Enforce clinic-level and record-level authorisation on every protected API.
- [ ] Add consent handling and an auditable record of sensitive actions.
- [ ] Validate and standardise API inputs and error responses.
- [ ] Add automated backend and frontend tests.
- [ ] Move frontend API configuration into environment variables.
- [ ] Complete Analytics and Settings workflows.
- [ ] Improve accessibility, responsive behaviour, and user-facing loading/error states.
- [ ] Add secure document handling and verified referral handover workflows.
- [ ] Complete a security and privacy review before any real-world clinical deployment.

## Contributing

This is an actively developed project. Before making a change:

1. Create a focused branch from the default branch.
2. Keep changes small and explain the problem they solve.
3. Run the frontend production build (`npm run build` inside `frontend`).
4. Test affected backend routes manually or with automated tests as they become available.
5. Never commit `.env` files, API keys, private documents, or real patient data.
6. Open a pull request with a clear summary, testing notes, and screenshots for UI changes.

## Maintainer

**Arvind Rebari** — [GitHub](https://github.com/Arvind-Rebari)

## License

No license file is currently included. Until a license is added, the repository should not be assumed to grant permission for reuse, redistribution, or modification.
