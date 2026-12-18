# 🚀 AI Career Copilot

### AI-Powered Career Development & Management Platform

An AI-powered career development platform that transforms resume analysis into actionable career guidance.

**AI Career Copilot** is a full-stack web application designed to help users understand their resumes, evaluate their skills, identify career opportunities, track learning progress, and manage job applications.

It combines resume analytics, AI-powered career assistance, skill gap analysis, job description matching, and personalized learning recommendations in one platform.

---

## 🌐 Live Application

| Component | Link |
|---|---|
| **Frontend** | [AI Career Copilot](https://ai-career-copilot-e2qpnkxkm-agasthya-hanus-projects.vercel.app) |
| **Backend** | [Backend API](https://ai-career-copilot-backend-bo5z.onrender.com) |
| **GitHub** | [Source Code](https://github.com/Agasthya-Hanu/ai-career-copilot) |

---

## ✨ Key Features

### 🔐 1. Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- User profile management.
- Secure access to user-specific application data.

### 📄 2. Resume Management
- Upload PDF, DOCX, and TXT resumes.
- Automatic resume text extraction.
- Resume history management.
- View, update, and delete uploaded resumes.
- Centralized resume management dashboard.

### 🧠 3. AI-Powered Resume Analysis
- Gemini-powered resume analysis.
- Automatic technical skill extraction.
- Career domain identification.
- Resume strengths and weaknesses analysis.
- Personalized resume improvement suggestions.
- Rule-based fallback when AI services are temporarily unavailable.

### 📊 4. Resume Analytics Dashboard
- Individual resume analytics.
- ATS-style score calculation.
- Detailed score breakdown.
- Technical skill distribution.
- Skill category analysis.
- Resume improvement insights.

### 🎯 5. Skill Gap Analyzer
- Role-based skill comparison.
- Identification of missing skills.
- Skill importance and priority analysis.
- Recommended topics to learn.
- Support for multiple career paths.

### 📚 6. Personalized Learning Roadmap
- Personalized learning recommendations.
- Learning tasks and subtopic management.
- Learning progress tracking.
- Completion status management.
- Study progress overview.
- Persistent learning records.

### 💼 7. Job Application Tracker
- Add job applications.
- Track application details.
- Update application status.
- View and manage applications.
- Delete application records.
- Persistent application history.

### 🤖 8. AI Career Assistant
- Resume-aware career guidance.
- Personalized career-related questions and answers.
- Skill gap-based recommendations.
- Learning progress context.
- Target-role guidance.
- Gemini API integration through a separate Python FastAPI service.

### 🔎 9. Job Description Matching
- Compare resume skills with job requirements.
- Identify matching and missing skills.
- View job compatibility insights.
- Maintain job match history.

---

## 🛠 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Resume Processing | Multer, pdf-parse, Mammoth |
| AI Engine | Python, FastAPI, Gemini API |
| Data Visualization | Recharts |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

---

## 🏗 System Architecture

The application follows a modular architecture with separate frontend, backend, database, and AI service components.

```text
                  ┌────────────────────┐
                  │        User        │
                  └─────────┬──────────┘
                            │
                            ▼
                  ┌────────────────────┐
                  │   React Frontend   │
                  │       Vercel       │
                  └─────────┬──────────┘
                            │
                            ▼
                  ┌────────────────────┐
                  │   Node.js Backend  │
                  │      Express       │
                  │      Render        │
                  └─────────┬──────────┘
                            │
              ┌─────────────┼──────────────┐
              │             │              │
              ▼             ▼              ▼
       ┌────────────┐ ┌────────────┐ ┌────────────┐
       │  MongoDB   │ │ Resume &   │ │ Python AI  │
       │   Atlas    │ │  User APIs │ │   Engine   │
       └────────────┘ └────────────┘ │   Render   │
                                    └─────┬──────┘
                                          │
                                          ▼
                                   ┌────────────┐
                                   │ Gemini API │
                                   └────────────┘
```

### Architecture Overview

1. **React Frontend:** Provides the user interface and communicates with backend APIs.
2. **Node.js & Express Backend:** Handles authentication, resume management, application logic, and API requests.
3. **MongoDB Atlas:** Stores user profiles, resumes, learning progress, and job application records.
4. **Python FastAPI Service:** Handles AI-related requests separately from the main backend.
5. **Gemini API:** Powers AI-assisted resume analysis and career-related conversations.

---

## 📂 Project Structure

```text
ai-career-copilot/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── ai-engine/
│   ├── services/
│   ├── main.py
│   └── requirements.txt
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following tools and accounts are available:

- Node.js and npm
- Python 3
- MongoDB Atlas account or MongoDB instance
- Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Agasthya-Hanu/ai-career-copilot.git

cd ai-career-copilot
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Configure the required environment variables in the backend `.env` file.

Start the backend server:

```bash
npm run dev
```

### 3. AI Engine Setup

Open another terminal and navigate to the AI engine directory:

```bash
cd ai-engine
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the Gemini API key and other required environment variables.

Start the FastAPI service:

```bash
uvicorn main:app --reload --port 8000
```

The FastAPI interactive documentation is available at:

```text
http://localhost:8000/docs
```

### 4. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local frontend URL displayed in the terminal.

---

## 🔄 Resume Analysis Workflow

The resume analysis process follows these steps:

```text
          Upload Resume
                │
                ▼
        Extract Resume Text
           PDF/DOCX/TXT
                │
                ▼
       Detect Technical Skills
                │
                ▼
       Identify Career Domain
                │
                ▼
       Generate ATS-Style Score
                │
                ▼
        AI-Powered Analysis
                │
                ▼
       Identify Strengths & Gaps
                │
                ▼
       Generate Recommendations
                │
                ▼
       Display Resume Analytics
```

---

## 🔒 Security & Data Management

- JWT-based authentication for protected routes.
- Password hashing using bcrypt.
- User-specific data management.
- MongoDB Atlas for persistent data storage.
- Environment variables for sensitive configuration.
- Separate AI service architecture.

**Note:** ATS-style scores generated by this application are application-specific estimates and are not official scores from commercial Applicant Tracking Systems.

---

## 🔮 Future Enhancements

- Advanced resume comparison and evaluation.
- Downloadable resume analysis reports.
- Expanded job recommendation capabilities.
- More personalized AI-powered career recommendations.
- Enhanced skill gap analysis.
- Additional career analytics and reporting features.

---

## 👨‍💻 Author

### Agasthya Thota

Computer Science and Engineering Student

- **GitHub:** [Agasthya-Hanu](https://github.com/Agasthya-Hanu)
- **Portfolio:** [Personal Portfolio](https://my-portfolio-rho-rust-79.vercel.app)
- **LinkedIn:** [Agasthya Thota](https://linkedin.com/in/agasthya-thota-45a23a373)

---

## ⭐ Support

If you find this project useful or interesting, consider giving the repository a ⭐ on GitHub!

Your support is appreciated.
If you find this project useful, consider giving the repository a star on GitHub!
