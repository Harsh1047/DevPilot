# DevPilot

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

DevPilot is an AI-powered code companion that connects to GitHub repositories and answers questions about your codebase. It indexes repository files, stores semantic code embeddings in PostgreSQL with pgvector, and retrieves relevant context before generating grounded answers with source citations.

## Website

<!-- Add the deployed website URL here when it is available. -->

**Live website:** `https://YOUR-WEBSITE-LINK.example`

## Features

- Sign in with GitHub using OAuth2.
- Browse public and private repositories you can access.
- Index repositories into chunked, searchable code embeddings.
- Chat with a repository using Groq and Google Gemini.
- Receive answers with citations back to relevant code locations.
- Create and manage repository chat sessions.
- Search and filter repositories and track indexing progress.
- Store Groq and Gemini API keys securely per user.
- Use light and dark themes.

## Tech Stack

**Frontend**

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- TanStack React Query

**Backend**

- Java 21
- Spring Boot
- Spring Security and GitHub OAuth2
- Spring AI
- PostgreSQL and pgvector
- Maven

## How It Works

1. Sign in with GitHub.
2. Open **Dashboard → Settings** and add your Groq and Google Gemini API keys.
3. Select a repository from the dashboard.
4. Start indexing. DevPilot reads eligible source files, splits them into chunks, and creates embeddings.
5. Open the repository chat and ask questions.
6. DevPilot retrieves relevant code and generates an answer with citations to source files.

## Prerequisites

- Node.js 20 or newer
- npm
- Java 21 or newer
- Maven (the included Maven wrapper can be used)
- Docker and Docker Compose
- A GitHub OAuth application
- A Groq API key
- A Google Gemini API key

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Harsh1047/DevPilot.git
cd DevPilot
```

### 2. Start PostgreSQL

The Docker Compose configuration runs PostgreSQL with the pgvector extension:

```bash
docker compose up -d
```

PostgreSQL is available at:

```text
Host: localhost
Port: 5433
Database: devpilot
Username: postgres
Password: postgres
```

### 3. Create a GitHub OAuth application

In GitHub, create an OAuth app and use these local callback values:

- **Homepage URL:** `http://localhost:3000`
- **Authorization callback URL:** `http://localhost:8080/login/oauth2/code/github`

Then set the generated credentials in your environment.

### 4. Configure the backend

The backend reads configuration from environment variables and `application.properties`. Required local variables are:

```bash
PASSWORD=postgres
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

Optional Groq defaults:

```bash
GROQ_API_BASE_URL=https://api.groq.com/openai/v1
GROQ_CHAT_MODEL=openai/gpt-oss-120b
```

> Groq and Gemini API keys are also configurable in the application's Settings page. Gemini is used for repository and query embeddings; Groq is used to generate chat answers.

Start the backend:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows, if `./mvnw` is unavailable, use:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The backend runs at `http://localhost:8080`.

### 5. Configure and start the frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

To override the backend URL for the frontend, set:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## Using DevPilot

1. Open `http://localhost:3000`.
2. Select **Continue with GitHub** and authorize the application.
3. Open **Dashboard → Settings** and add:
   - A Gemini API key to index repositories and embed questions.
   - A Groq API key to generate chat responses.
4. Return to the dashboard and select **Refresh repositories** if needed.
5. Start indexing on a repository. The dashboard shows pending, indexing, ready, and failed states.
6. When indexing is ready, open the repository chat and ask questions.

## Scripts

### Frontend

From `client`:

```bash
npm run dev    # Start the Next.js development server
npm run build  # Create a production build
npm run start  # Start the production server
npm run lint   # Run ESLint
```

### Backend

From `backend`:

```bash
./mvnw test                 # Run backend tests
./mvnw spring-boot:run      # Start the backend in development
./mvnw clean package        # Build a packaged backend
```

## Project Structure

```text
DevPilot/
├── backend/                  # Java Spring Boot API
│   └── src/main/java/com/devpilot/backend/
│       ├── controllers/      # REST endpoints
│       ├── security/         # OAuth2 and current-user handling
│       ├── services/         # GitHub, indexing, and AI logic
│       └── repository/       # Database repositories
├── client/                   # Next.js frontend
│   ├── app/                  # Pages and route layouts
│   ├── components/           # UI and feature components
│   ├── hooks/                # React Query hooks
│   └── lib/                  # API and utility code
├── docker/                   # PostgreSQL initialization scripts
└── docker-compose.yml        # Local PostgreSQL and pgvector setup
```

## Environment Summary

| Variable | Required | Purpose |
| --- | --- | --- |
| `PASSWORD` | Yes | PostgreSQL password used by the backend |
| `GITHUB_CLIENT_ID` | Yes | GitHub OAuth application client ID |
| `GITHUB_CLIENT_SECRET` | Yes | GitHub OAuth application client secret |
| `GROQ_API_BASE_URL` | No | Groq OpenAI-compatible API base URL |
| `GROQ_CHAT_MODEL` | No | Groq chat model |
| `NEXT_PUBLIC_API_BASE_URL` | No | Frontend backend URL; defaults to `http://localhost:8080` |

Groq and Gemini secrets supplied through the dashboard are stored by the backend for each user rather than by the frontend environment.

## License

This project is licensed under the [MIT License](LICENSE).
