#  AI-Powered Job Application Tracker

A full-stack Kanban board application that uses OpenAI to automatically extract job details from descriptions and generate tailored resume bullet points.

##  Features
- **Drag-and-Drop Kanban Board:** Track applications across Applied, Phone Screen, Interview, Offer, and Rejected stages.
- **AI Data Extraction:** Paste a job description, and the AI strictly extracts the Company, Role, Location, Seniority, and Required Skills.
- **Smart Resume Tailoring:** Automatically generates 3-5 role-specific resume bullet points based on the parsed job description with one-click copy functionality.
- **Secure Authentication:** JWT-based user login and registration.

##  Tech Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend:** Node.js, Express, TypeScript
- **Database:** MongoDB, Mongoose
- **AI Integration:** OpenAI API (`gpt-4o-mini`)

##  Architectural Decisions
- **Service Layer Pattern:** Extracted all OpenAI API logic into a dedicated `aiService.ts` layer rather than placing it directly in the controller. This separates concerns, keeps controllers thin, and makes swapping AI models easier in the future.
- **Strict AI Prompting:** Utilized a heavily constrained System Prompt with `response_format: { type: "json_object" }` to prevent the AI from hallucinating skills that were not explicitly in the job description text.
- **Strong Typing:** Eliminated `any` types by creating strict TypeScript interfaces (`ParsedAIData`, `Application`) shared across the frontend and backend.
- **Frontend State Management:** Handled loading, error, and empty states locally within React components to ensure the UI never crashes on bad AI output or API failures.

##  Local Setup & Running the Project

### 1. Environment Variables
Create a `.env` file in the **backend** directory based on the provided `.env.example`:
\`\`\`env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_api_key
\`\`\`

Create a `.env` file in the **frontend** directory:
\`\`\`env
VITE_API_URL=http://localhost:5000/api
\`\`\`

### 2. Installation & Startup
Open two separate terminals.

**Terminal 1: Backend**
\`\`\`bash
cd job-tracker-backend
npm install
npm run dev
\`\`\`

**Terminal 2: Frontend**
\`\`\`bash
cd job-tracker-frontend
npm install
npm run dev
\`\`\`
The application will be running at `http://localhost:5173`.
