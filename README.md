# 🚀 AI Career Copilot

**An AI-powered career development platform that transforms resume analysis into actionable career guidance.**

AI Career Copilot is a full-stack web application designed to help users understand their resumes, evaluate their skills, identify career opportunities, track learning progress, and manage job applications.

It combines resume analytics, AI-powered career assistance, skill gap analysis, and personalized learning recommendations in one platform.

## 🌐 Live Application

- **Frontend:** https://ai-career-copilot-e2qpnkxkm-agasthya-hanus-projects.vercel.app
- **Backend:** https://ai-career-copilot-backend-bo5z.onrender.com
- **GitHub:** https://github.com/Agasthya-Hanu/ai-career-copilot

---

## ✨ Key Features

### 🔐 Authentication & User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- User profile management.

### 📄 Resume Management
- Upload PDF, DOCX, and TXT resumes.
- Automatic resume text extraction.
- Resume history management.
- View, update, and delete uploaded resumes.

### 🧠 AI-Powered Resume Analysis
- Gemini-powered resume analysis.
- Automatic skill extraction.
- Career domain identification.
- Resume strengths and weaknesses.
- Personalized improvement suggestions.
- Rule-based fallback when AI services are temporarily unavailable.

### 📊 Resume Analytics Dashboard
- Individual resume analytics.
- ATS-style score calculation.
- Detailed score breakdown.
- Technical skill distribution.
- Skill category analysis.
- Resume improvement insights.

### 🎯 Skill Gap Analyzer
- Role-based skill comparison.
- Identification of missing skills.
- Skill importance and priority.
- Recommended topics to learn.
- Support for multiple career paths.

### 📚 Personalized Learning Roadmap
- Personalized learning recommendations.
- Topics and subtopics tracking.
- Learning progress management.
- Completion status tracking.
- Study progress overview.

### 💼 Job Application Tracker
- Add job applications.
- Track application details.
- Update application status.
- View and manage applications.
- Delete application records.

### 🤖 AI Career Assistant
- Resume-aware career guidance.
- Personalized career-related questions and answers.
- Skill gap-based recommendations.
- Learning progress context.
- Target-role guidance.

### 🔎 Job Description Matching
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
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Resume Processing | Multer, pdf-parse, Mammoth |
| AI Engine | Python, FastAPI, Gemini API |
| Data Visualization | Recharts |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

---

## 🏗 System Architecture

```text
                 ┌────────────────────┐
                 │       User         │
                 └─────────┬──────────┘
                           │
                           ▼
                 ┌────────────────────┐
                 │   React Frontend   │
                 │      Vercel        │
                 └─────────┬──────────┘
                           │
                           ▼
                 ┌────────────────────┐
                 │  Node.js Backend  │
                 │     Express       │
                 │      Render       │
                 └─────────┬──────────┘
                           │
             ┌─────────────┼──────────────┐
             │             │              │
             ▼             ▼              ▼
        ┌─────────┐  ┌───────────┐  ┌────────────┐
        │ MongoDB │  │ Resume &  │  │ Python AI  │
        │ Atlas   │  │ User APIs │  │   Engine   │
        └─────────┘  └───────────┘  └─────┬──────┘
                                          │
                                          ▼
                                   ┌─────────────┐
                                   │ Gemini API  │
                                   └─────────────┘
```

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

- Node.js and npm
- Python 3
- MongoDB Atlas account or MongoDB instance
- Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Agasthya-Hanu/ai-career-copilot.git

cd ai-career-copilot
```

### 2. Backend Setup

```bash
cd backend

npm install

npm run dev
```

Configure the required environment variables in the backend `.env` file.

### 3. AI Engine Setup

Open another terminal:

```bash
cd ai-engine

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

Start the AI engine:

```bash
uvicorn main:app --reload --port 8000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd client

npm install

npm run dev
```

Open the local frontend URL displayed in the terminal.

---

## 🔄 Resume Analysis Workflow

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

## 🔮 Future Enhancements

- Advanced resume comparison.
- Downloadable resume analysis reports.
- Expanded job recommendation capabilities.
- Additional AI-powered career development features.
- Further improvements to analytics and user experience.

---

## 👨‍💻 Author

**Agasthya Thota**

Computer Science and Engineering Student

GitHub: https://github.com/Agasthya-Hanu

---

## ⭐ Support

If you find this project useful, consider giving the repository a star on GitHub!