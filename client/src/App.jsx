import { useState, useEffect, useMemo } from "react";
import axios from "axios";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import JobMatchHistory from "./components/JobMatchHistory";
import LearningProgressTracker from "./components/LearningProgressTracker";
import JobApplicationTracker from "./components/JobApplicationTracker";
import CareerAssistant from "./components/CareerAssistant";
import PublicLandingPage from "./components/PublicLandingPage";

import "./main.css";

const API_BASE_URL = "https://ai-career-copilot-backend-bo5z.onrender.com/api";

// =====================================================
// CONSTANTS
// =====================================================

const DOMAINS = [
  { value: "software", label: "Software Engineering" },
  { value: "mechanical", label: "Mechanical Engineering" },
  { value: "civil", label: "Civil Engineering" },
  { value: "electronics", label: "Electronics" },
  { value: "mba", label: "MBA / Management" },
  { value: "healthcare", label: "Healthcare" },
];

const ROLE_REQUIREMENTS = {
  "Software Engineer": [
    "C++",
    "Java",
    "Python",
    "DSA",
    "OOP",
    "DBMS",
    "SQL",
    "Operating Systems",
    "Computer Networks",
    "Git",
  ],

  "Frontend Developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Git",
    "REST API",
  ],

  "Backend Developer": [
    "Node.js",
    "Express.js",
    "Java",
    "Python",
    "SQL",
    "MongoDB",
    "REST API",
    "Git",
    "Docker",
  ],

  "Full Stack Developer": [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "SQL",
    "REST API",
    "Git",
  ],

  "Data Analyst": [
    "Python",
    "SQL",
    "Excel",
    "Statistics",
    "Pandas",
    "NumPy",
    "Power BI",
    "Tableau",
  ],
};

const SKILL_DETAILS = {
  // SOFTWARE ENGINEERING
  "C++": {
    importance: "High",
    reason: "C++ develops strong programming, problem-solving and memory-management skills.",
    topics: ["Syntax and fundamentals", "Pointers and references", "STL", "OOP", "Memory management"],
    priority: 1,
  },
  Java: {
    importance: "High",
    reason: "Java is widely used in enterprise software and backend development.",
    topics: ["Core Java", "OOP", "Collections Framework", "Exception Handling", "Multithreading"],
    priority: 1,
  },
  Python: {
    importance: "High",
    reason: "Python is useful for backend development, automation, scripting and AI applications.",
    topics: ["Python fundamentals", "Functions", "OOP", "File handling", "Libraries"],
    priority: 1,
  },
  DSA: {
    importance: "High",
    reason: "Data Structures and Algorithms are essential for coding interviews and efficient software development.",
    topics: ["Arrays and strings", "Linked lists", "Stacks and queues", "Trees and graphs", "Sorting and searching", "Dynamic programming"],
    priority: 1,
  },
  OOP: {
    importance: "High",
    reason: "Object-oriented programming helps build modular, reusable and maintainable applications.",
    topics: ["Classes and objects", "Inheritance", "Polymorphism", "Encapsulation", "Abstraction"],
    priority: 1,
  },
  DBMS: {
    importance: "High",
    reason: "DBMS knowledge is important for designing and managing application data.",
    topics: ["Database fundamentals", "Keys and constraints", "Normalization", "Joins", "Transactions and ACID"],
    priority: 1,
  },
  SQL: {
    importance: "High",
    reason: "SQL is essential for querying and managing relational databases.",
    topics: ["SELECT queries", "Joins", "Subqueries", "CTEs", "Window functions", "Indexes"],
    priority: 1,
  },
  "Operating Systems": {
    importance: "High",
    reason: "Operating systems knowledge helps developers understand processes, memory and resource management.",
    topics: ["Processes and threads", "CPU scheduling", "Deadlocks", "Memory management", "Virtual memory"],
    priority: 2,
  },
  "Computer Networks": {
    importance: "Medium",
    reason: "Networking knowledge helps developers understand communication between applications and servers.",
    topics: ["OSI and TCP/IP models", "HTTP and HTTPS", "DNS", "TCP and UDP", "IP addressing"],
    priority: 2,
  },

  // FRONTEND DEVELOPMENT
  HTML: {
    importance: "High",
    reason: "HTML provides the structure and semantic foundation of web applications.",
    topics: ["HTML elements", "Forms", "Semantic HTML", "Tables", "Accessibility"],
    priority: 1,
  },
  CSS: {
    importance: "High",
    reason: "CSS is essential for styling and creating responsive user interfaces.",
    topics: ["Selectors", "Box model", "Flexbox", "CSS Grid", "Responsive design"],
    priority: 1,
  },
  JavaScript: {
    importance: "High",
    reason: "JavaScript powers interactive web applications and modern frontend development.",
    topics: ["Variables and functions", "Arrays and objects", "DOM manipulation", "Promises and async/await", "ES6+"],
    priority: 1,
  },
  React: {
    importance: "High",
    reason: "React is widely used to build reusable and interactive frontend components.",
    topics: ["Components", "Props and state", "Hooks", "Context API", "Routing", "API integration"],
    priority: 1,
  },
  TypeScript: {
    importance: "Medium",
    reason: "TypeScript adds static typing to JavaScript and improves maintainability in larger applications.",
    topics: ["Types", "Interfaces", "Type aliases", "Generics", "React with TypeScript"],
    priority: 2,
  },
  "Tailwind CSS": {
    importance: "Medium",
    reason: "Tailwind CSS helps developers build consistent interfaces using utility classes.",
    topics: ["Utility classes", "Spacing and sizing", "Flexbox and Grid", "Responsive utilities", "Customization"],
    priority: 2,
  },

  // BACKEND DEVELOPMENT
  "Node.js": {
    importance: "High",
    reason: "Node.js allows developers to build scalable server-side applications using JavaScript.",
    topics: ["Node.js fundamentals", "Modules", "NPM", "Asynchronous programming", "File system", "Event loop"],
    priority: 1,
  },
  "Express.js": {
    importance: "High",
    reason: "Express.js simplifies backend development through routing and middleware.",
    topics: ["Routing", "Middleware", "REST API development", "Error handling", "Authentication"],
    priority: 1,
  },
  MongoDB: {
    importance: "High",
    reason: "MongoDB is widely used in full-stack applications for flexible document-based data storage.",
    topics: ["MongoDB fundamentals", "Collections and documents", "CRUD operations", "MongoDB with Node.js", "Mongoose schemas and models", "Aggregation pipelines", "Database indexing"],
    priority: 1,
  },
  "REST API": {
    importance: "High",
    reason: "REST APIs allow frontend applications and backend services to communicate.",
    topics: ["HTTP methods", "Status codes", "Request and response handling", "API design", "Authentication", "API testing"],
    priority: 1,
  },
  Docker: {
    importance: "Medium",
    reason: "Docker packages applications and dependencies into containers for consistent deployment.",
    topics: ["Container fundamentals", "Images and containers", "Dockerfile", "Docker Compose", "Container networking"],
    priority: 3,
  },
  Git: {
    importance: "High",
    reason: "Git is essential for version control and collaborative software development.",
    topics: ["Repositories", "Commits", "Branches", "Merging", "Pull requests", "Conflict resolution"],
    priority: 1,
  },

  // DATA ANALYTICS
  Excel: {
    importance: "High",
    reason: "Excel is commonly used for organizing, cleaning and analyzing structured data.",
    topics: ["Formulas", "Functions", "Sorting and filtering", "Pivot tables", "Charts"],
    priority: 1,
  },
  Statistics: {
    importance: "High",
    reason: "Statistics helps analysts interpret data and make evidence-based decisions.",
    topics: ["Mean, median and mode", "Variance and standard deviation", "Probability", "Distributions", "Hypothesis testing"],
    priority: 1,
  },
  Pandas: {
    importance: "High",
    reason: "Pandas provides powerful tools for data cleaning, manipulation and analysis in Python.",
    topics: ["Series and DataFrames", "Data loading", "Filtering", "Missing values", "Grouping and aggregation"],
    priority: 1,
  },
  NumPy: {
    importance: "High",
    reason: "NumPy supports efficient numerical computing and array operations in Python.",
    topics: ["Arrays", "Indexing and slicing", "Array operations", "Broadcasting", "Linear algebra"],
    priority: 2,
  },
  "Power BI": {
    importance: "Medium",
    reason: "Power BI helps transform data into interactive reports and business dashboards.",
    topics: ["Data importing", "Data transformation", "Data modeling", "DAX basics", "Dashboard creation"],
    priority: 2,
  },
  Tableau: {
    importance: "Medium",
    reason: "Tableau is used to create interactive visualizations and communicate data insights.",
    topics: ["Data connections", "Charts", "Calculated fields", "Filters", "Dashboards"],
    priority: 2,
  },
};

// =====================================================
// STYLES
// =====================================================

const styles = {
  app: {
    minHeight: "100vh",
    background: "#0b1020",
    color: "#e5e7eb",
    fontFamily: "Inter, Arial, sans-serif",
  },

  authContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    background:
      "radial-gradient(circle at top right, #25205c 0%, #0b1020 45%)",
  },

  authCard: {
    width: "100%",
    maxWidth: "430px",
    background: "#151c30",
    border: "1px solid #29334d",
    borderRadius: "18px",
    padding: "35px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },

  input: {
    width: "100%",
    padding: "12px 14px",
    background: "#0d1426",
    border: "1px solid #34405c",
    borderRadius: "8px",
    color: "#fff",
    outline: "none",
    marginTop: "7px",
    marginBottom: "17px",
    boxSizing: "border-box",
    fontSize: "14px",
  },

  textarea: {
    width: "100%",
    minHeight: "150px",
    padding: "14px",
    background: "#0d1426",
    border: "1px solid #34405c",
    borderRadius: "9px",
    color: "#fff",
    resize: "vertical",
    boxSizing: "border-box",
    fontSize: "14px",
    lineHeight: "1.6",
    marginTop: "10px",
  },

  button: {
    padding: "11px 17px",
    borderRadius: "8px",
    border: "none",
    background: "#6366f1",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },

  secondaryButton: {
    padding: "10px 15px",
    borderRadius: "8px",
    border: "1px solid #3b4765",
    background: "#202a42",
    color: "#e5e7eb",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },

  dangerButton: {
    padding: "9px 13px",
    borderRadius: "7px",
    border: "1px solid #7f303d",
    background: "#421e2a",
    color: "#fca5a5",
    cursor: "pointer",
    fontSize: "12px",
  },

  card: {
    background: "#151c30",
    border: "1px solid #29334d",
    borderRadius: "13px",
    padding: "20px",
    marginBottom: "18px",
  },

  label: {
    fontSize: "13px",
    color: "#a5b4cc",
    fontWeight: "600",
  },

  muted: {
    color: "#94a3b8",
    fontSize: "13px",
  },

  heading: {
    fontSize: "23px",
    fontWeight: "700",
    marginBottom: "7px",
    color: "#f8fafc",
  },

  badge: {
    display: "inline-block",
    padding: "5px 10px",
    background: "#252b50",
    color: "#c4b5fd",
    borderRadius: "20px",
    fontSize: "11px",
    margin: "4px",
  },
};

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const getHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

const getScore = (resume) => {
  return (
    resume?.aiResult?.score ??
    resume?.aiResult?.atsScore ??
    resume?.score ??
    0
  );
};

const getSkills = (resume) => {
  if (!Array.isArray(resume?.skills)) return [];

  return resume.skills
    .map((skill) => {
      if (typeof skill === "string") return skill;
      return skill?.name || skill?.skill || "";
    })
    .filter(Boolean);
};

const normalizeSkill = (skill = "") => {
  const value = skill.toLowerCase().trim();

  const aliases = {
    "react.js": "react",
    reactjs: "react",
    "express.js": "express",
    expressjs: "express",
    nodejs: "node.js",
    js: "javascript",
    ts: "typescript",
    "structured query language": "sql",
    "object oriented programming": "oop",
    "data structures and algorithms": "dsa",
    "tailwind": "tailwind css",
    "rest apis": "rest api",
"rest apis ": "rest api",
"scikit learn": "scikit-learn",
  };

  return aliases[value] || value;
};

const uniqueSkills = (skills) => {
  const map = new Map();

  skills.forEach((skill) => {
    const key = normalizeSkill(skill);

    if (key && !map.has(key)) {
      map.set(key, skill);
    }
  });

  return [...map.values()];
};

// =====================================================
// SKILL CATEGORIZATION
// =====================================================

const categorizeSkills = (skills = []) => {
  const categories = {
    Programming: [
      "C",
      "C++",
      "Java",
      "Python",
      "JavaScript",
      "TypeScript",
      "C#",
      "PHP",
      "Ruby",
      "Go",
    ],

    Frontend: [
      "HTML",
      "CSS",
      "React",
      "React.js",
      "Angular",
      "Vue",
      "Tailwind",
      "Tailwind CSS",
      "Bootstrap",
      "Next.js",
    ],

    Backend: [
      "Node.js",
      "Express",
      "Express.js",
      "Django",
      "Flask",
      "Spring Boot",
      "REST API",
      "REST APIs",
    ],

    Databases: [
      "MySQL",
      "MongoDB",
      "PostgreSQL",
      "SQL",
      "Firebase",
      "Oracle",
    ],

    "AI / Machine Learning": [
      "Machine Learning",
      "Deep Learning",
      "TensorFlow",
      "scikit-learn",
      "PyTorch",
      "Pandas",
      "NumPy",
    ],

    "Security & Authentication": [
      "JWT",
      "OAuth",
      "Authentication",
      "Authorization",
    ],

    Tools: [
      "Git",
      "GitHub",
      "Docker",
      "AWS",
      "Azure",
      "Vercel",
      "VS Code",
      "Linux",
    ],

    "Core CS": [
      "DSA",
      "OOP",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "Data Structures",
      "Algorithms",
    ],
  };

  return Object.entries(categories)
    .map(([category, keywords]) => {
      const matched = skills.filter((skill) =>
        keywords.some(
          (keyword) =>
            normalizeSkill(skill) === normalizeSkill(keyword)
        )
      );

      return {
        category,
        count: matched.length,
        skills: matched,
      };
    })
    .filter((item) => item.count > 0);
};

// =====================================================
// SKILL GAP ANALYSIS
// =====================================================

const analyzeSkillGap = (skills, role) => {
  const required = ROLE_REQUIREMENTS[role] || [];

  const detected = skills.map(normalizeSkill);

  // Skills that can satisfy equivalent requirements
  const skillAliases = {
    sql: ["mysql", "postgresql", "postgres", "sqlite", "sql server"],
  };

  const hasSkill = (requiredSkill) => {
    const normalized = normalizeSkill(requiredSkill);

    // Direct match
    if (detected.includes(normalized)) {
      return true;
    }

    // Check equivalent skills
    const aliases = skillAliases[normalized] || [];

    return aliases.some((alias) =>
      detected.includes(normalizeSkill(alias))
    );
  };

  const matched = required.filter(hasSkill);

  const missing = required.filter(
    (skill) => !hasSkill(skill)
  );

  const percentage = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  return {
    required,
    matched,
    missing,
    percentage,
    totalRequired: required.length,
  };
};

// =====================================================
// LEARNING PLAN
// =====================================================

const LEARNING_PLANS = {
  "C++": {
    objective: "Strengthen programming fundamentals using C++.",
    practice: "Practice arrays, strings, pointers and STL problems.",
    project: "Build a console-based student management system.",
  },

  Java: {
    objective: "Understand Java syntax, OOP and collections.",
    practice: "Practice classes, inheritance and collection problems.",
    project: "Build a simple banking application.",
  },

  Python: {
    objective: "Learn Python syntax, functions and data structures.",
    practice: "Solve beginner Python programming exercises.",
    project: "Build a simple file management utility.",
  },

  DSA: {
    objective: "Develop problem-solving and algorithmic thinking.",
    practice: "Practice arrays, strings, searching and sorting.",
    project: "Implement common data structures from scratch.",
  },

  OOP: {
    objective: "Understand the four pillars of object-oriented programming.",
    practice: "Implement inheritance, abstraction and polymorphism.",
    project: "Build a library management application.",
  },

  DBMS: {
    objective: "Understand relational databases and database design.",
    practice: "Practice SQL queries, keys and normalization.",
    project: "Design a student database.",
  },

  SQL: {
    objective: "Improve database querying skills.",
    practice: "Practice joins, subqueries and aggregate functions.",
    project: "Create a sales analysis database.",
  },

  "Operating Systems": {
    objective: "Understand processes, memory and CPU scheduling.",
    practice: "Study scheduling algorithms and deadlocks.",
    project: "Implement a CPU scheduling simulator.",
  },

  "Computer Networks": {
    objective: "Understand networking protocols and communication.",
    practice: "Study OSI, TCP/IP, DNS and HTTP.",
    project: "Build a basic client-server application.",
  },

  Git: {
    objective: "Learn version control fundamentals.",
    practice: "Practice commits, branches, merging and pull requests.",
    project: "Maintain a project using Git and GitHub.",
  },

  HTML: {
    objective: "Understand semantic HTML and page structure.",
    practice: "Build forms, tables and semantic layouts.",
    project: "Create a personal portfolio webpage.",
  },

  CSS: {
    objective: "Improve styling and responsive design skills.",
    practice: "Practice Flexbox, Grid and media queries.",
    project: "Build a responsive landing page.",
  },

  JavaScript: {
    objective: "Understand JavaScript fundamentals and DOM manipulation.",
    practice: "Practice functions, arrays, objects and promises.",
    project: "Build an interactive task manager.",
  },

  React: {
    objective: "Understand components, hooks and state management.",
    practice: "Practice useState, useEffect and component composition.",
    project: "Build a React dashboard.",
  },

  "Node.js": {
    objective: "Understand server-side JavaScript.",
    practice: "Practice modules, asynchronous programming and APIs.",
    project: "Build a REST API.",
  },

  "Express.js": {
    objective: "Learn backend routing and middleware.",
    practice: "Create routes, controllers and middleware.",
    project: "Build an authentication API.",
  },

  MongoDB: {
    objective: "Understand NoSQL databases and document modelling.",
    practice: "Practice CRUD operations and Mongoose schemas.",
    project: "Create a database-backed application.",
  },

  "REST API": {
    objective: "Understand REST principles and HTTP methods.",
    practice: "Practice GET, POST, PUT and DELETE requests.",
    project: "Build a CRUD API.",
  },

  Docker: {
    objective: "Understand containerization fundamentals.",
    practice: "Practice Docker images and containers.",
    project: "Containerize a simple web application.",
  },

  Excel: {
    objective: "Learn spreadsheet analysis.",
    practice: "Practice formulas, pivot tables and charts.",
    project: "Build a sales analysis dashboard.",
  },

  Pandas: {
    objective: "Learn data manipulation using Pandas.",
    practice: "Practice filtering, grouping and cleaning datasets.",
    project: "Analyze a public dataset.",
  },

  NumPy: {
    objective: "Understand numerical computing in Python.",
    practice: "Practice arrays and matrix operations.",
    project: "Build a basic numerical analysis tool.",
  },

  Statistics: {
    objective: "Understand descriptive and inferential statistics.",
    practice: "Practice mean, median, variance and probability.",
    project: "Perform statistical analysis on a dataset.",
  },

  "Power BI": {
    objective: "Learn data visualization and dashboard creation.",
    practice: "Practice data modelling and DAX basics.",
    project: "Create an interactive business dashboard.",
  },

  Tableau: {
    objective: "Learn data visualization fundamentals.",
    practice: "Practice charts, filters and dashboards.",
    project: "Create a data visualization dashboard.",
  },
};

const getLearningPlan = (skill) => {
  return (
    LEARNING_PLANS[skill] || {
      objective: `Understand the fundamentals of ${skill}.`,
      practice: `Study the important concepts and practice ${skill}.`,
      project: `Build a small practical project using ${skill}.`,
    }
  );
};

const generateLearningRoadmap = (missingSkills) => {
  return missingSkills.map((skill, index) => ({
    skill,
    step: index + 1,
    ...getLearningPlan(skill),
  }));
};

// =====================================================
// RESUME INSIGHTS
// =====================================================

const generateResumeInsights = (resume) => {
  const skills = getSkills(resume);
  const text = (resume?.resumeText || "").toLowerCase();
  const score = getScore(resume);

  const strengths = [];
  const improvements = [];

  if (skills.length >= 8) {
    strengths.push("Good range of technical skills detected.");
  } else {
    improvements.push("Consider adding relevant technical skills.");
  }

  if (score >= 75) {
    strengths.push("Your resume has a strong ATS-style score.");
  } else {
    improvements.push("Improve resume structure and keyword coverage.");
  }

  if (text.includes("project") || text.includes("projects")) {
    strengths.push("Project-related content is present.");
  } else {
    improvements.push("Add relevant academic or personal projects.");
  }

  if (text.includes("experience") || text.includes("internship")) {
    strengths.push("Experience-related content is present.");
  } else {
    improvements.push("Highlight internship or practical experience.");
  }

  if (text.includes("education")) {
    strengths.push("Education information is detected.");
  } else {
    improvements.push("Make your education section clear.");
  }

  if (text.includes("achievement") || text.includes("certification")) {
    strengths.push("Achievements or certifications are mentioned.");
  } else {
    improvements.push("Include relevant achievements or certifications.");
  }

  return { strengths, improvements };
};

// =====================================================
// JOB DESCRIPTION MATCHING
// =====================================================

const JOB_SKILL_CATALOG = [
  "C++",
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "HTML",
  "CSS",
  "React",
  "Angular",
  "Vue",
  "Node.js",
  "Express.js",
  "MongoDB",
  "MySQL",
  "PostgreSQL",
  "SQL",
  "AWS",
  "Azure",
  "Docker",
  "Git",
  "GitHub",
  "REST API",
  "DSA",
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
  "Statistics",
  "Excel",
  "Power BI",
  "Tableau",
  "Tailwind CSS",
  "Django",
  "Flask",
  "Spring Boot",
  "Next.js",
];

const analyzeJobDescription = (resumeSkills, description) => {
  const text = description.toLowerCase();

  const requiredSkills = JOB_SKILL_CATALOG.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const regex = new RegExp(`(^|[^a-z0-9])${escaped.toLowerCase()}([^a-z0-9]|$)`);

    return regex.test(text);
  });

  const resumeNormalized = resumeSkills.map(normalizeSkill);

  const matchedSkills = requiredSkills.filter((skill) =>
    resumeNormalized.includes(normalizeSkill(skill))
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !resumeNormalized.includes(normalizeSkill(skill))
  );

  const matchPercentage = requiredSkills.length
    ? Math.round(
        (matchedSkills.length / requiredSkills.length) * 100
      )
    : 0;

  const recommendations = [];

  if (missingSkills.length > 0) {
    recommendations.push(
      `Consider learning these skills: ${missingSkills.join(", ")}.`
    );
  }

  if (text.includes("project") && !resumeSkills.length) {
    recommendations.push(
      "Add relevant practical projects to demonstrate your abilities."
    );
  }

  if (requiredSkills.length === 0) {
    recommendations.push(
      "No recognized technical keywords were detected. Review the job description."
    );
  }

  if (matchPercentage >= 70) {
    recommendations.push(
      "Your detected resume skills have good overlap with this job description."
    );
  } else {
    recommendations.push(
      "Consider improving your resume's alignment with the required skills."
    );
  }

  return {
    matchPercentage,
    requiredSkills,
    matchedSkills,
    missingSkills,
    recommendations,
  };
};

// =====================================================
// REUSABLE COMPONENTS
// =====================================================

function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: "22px" }}>
      <h2 style={styles.heading}>{title}</h2>

      {subtitle && (
        <p style={styles.muted}>{subtitle}</p>
      )}
    </div>
  );
}

function StatCard({ title, value, subtitle }) {
  return (
    <div style={styles.card}>
      <p style={styles.muted}>{title}</p>

      <h2
        style={{
          fontSize: "30px",
          margin: "12px 0 5px",
          color: "#c4b5fd",
        }}
      >
        {value}
      </h2>

      <p style={styles.muted}>{subtitle}</p>
    </div>
  );
}

function SkillChips({ skills }) {
  if (!skills?.length) {
    return <p style={styles.muted}>No skills detected.</p>;
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
      {skills.map((skill, index) => (
        <span key={`${skill}-${index}`} style={styles.badge}>
          {skill}
        </span>
      ))}
    </div>
  );
}

// =====================================================
// MAIN APPLICATION
// =====================================================

export default function App() {
  // AUTHENTICATION
  const [token, setToken] = useState(
    localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      ""
  );

  const [authMode, setAuthMode] = useState("login");
  const [showLanding, setShowLanding] = useState(true);
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [user, setUser] = useState(null);

  // APP
  const [activePage, setActivePage] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
 

  // RESUMES
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [uploading, setUploading] = useState(false);

  // EDIT RESUME
  const [editingResume, setEditingResume] = useState(null);
  const [editFileName, setEditFileName] = useState("");
  const [editDomain, setEditDomain] = useState("software");

  // SKILL GAP
 // SKILL GAP
const [targetRole, setTargetRole] = useState("Software Engineer");

// AUTO-LOAD LATEST RESUME FOR AI CAREER ASSISTANT
// AUTO-LOAD LATEST RESUME FOR AI CAREER ASSISTANT
useEffect(() => {
  const loadLatestResume = async () => {
    if (
      activePage !== "careerAssistant" ||
      selectedResume ||
      !token ||
      initializing ||
      resumes.length === 0
    ) {
      return;
    }

    try {
      const latestResume = resumes[0];

      const response = await axios.get(
        `${API_BASE_URL}/resume/${latestResume._id}`,
        { headers: getHeaders(token) }
      );

      const resume = response.data.resume || response.data;

      setSelectedResume(resume);

      console.log(
        "Latest resume loaded for Career Assistant:",
        resume
      );
    } catch (error) {
      console.error(
        "Career Assistant resume loading failed:",
        error
      );
    }
  };

  loadLatestResume();
}, [
  activePage,
  resumes,
  selectedResume,
  token,
  initializing
]);

useEffect(() => {
  const recommendedRole = selectedResume?.aiResult?.role;

  if (recommendedRole) {
    const role = recommendedRole.toLowerCase();

const normalizedRole = role.includes("full") && role.includes("stack")
  ? "Full Stack Developer"
  : role.includes("front")
  ? "Frontend Developer"
  : role.includes("back")
  ? "Backend Developer"
  : role.includes("data")
  ? "Data Analyst"
  : "Software Engineer";

    setTargetRole(normalizedRole);
  }
}, [selectedResume]);

  // JOB MATCH
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobMatchResult, setJobMatchResult] = useState(null);
  const [savingJobMatch, setSavingJobMatch] = useState(false);

  // ===================================================
  // MESSAGE HANDLER
  // ===================================================

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ===================================================
  // FETCH PROFILE AND RESUMES
  // ===================================================

  const loadApplicationData = async (authToken) => {
    try {
      const headers = getHeaders(authToken);

      const [profileResponse, resumeResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/profile`, { headers }),

        axios.get(`${API_BASE_URL}/resume/my-resumes`, { headers }),
      ]);

      const profileData = profileResponse.data;

      setUser(
        profileData.user ||
          profileData.profile ||
          profileData
      );

      const resumeData = resumeResponse.data;

      setResumes(
        Array.isArray(resumeData)
          ? resumeData
          : resumeData.resumes || []
      );
    } catch (error) {
      console.error("Application loading error:", error);

      localStorage.removeItem("token");
      localStorage.removeItem("authToken");

      setToken("");
      setUser(null);
      setResumes([]);
    } finally {
      setInitializing(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadApplicationData(token);
    } else {
      setInitializing(false);
    }
  }, []);

  // ===================================================
  // AUTHENTICATION
  // ===================================================

  const handleAuthChange = (event) => {
    setAuthData({
      ...authData,
      [event.target.name]: event.target.value,
    });
  };

  const handleAuthentication = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        authMode === "login" ? "/auth/login" : "/auth/signup";

      const payload =
        authMode === "login"
          ? {
              email: authData.email,
              password: authData.password,
            }
          : authData;

      const response = await axios.post(
        `${API_BASE_URL}${endpoint}`,
        payload
      );

      const receivedToken = response.data.token;

      if (!receivedToken) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem("token", receivedToken);

      setToken(receivedToken);

      await loadApplicationData(receivedToken);

      setActivePage("dashboard");

      showMessage(
        authMode === "login"
          ? "Welcome back!"
          : "Your account has been created successfully."
      );
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          error.message ||
          "Authentication failed.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");

    setToken("");
    setUser(null);
    setResumes([]);
    setSelectedResume(null);
    setActivePage("dashboard");

    setJobDescription("");
    setJobMatchResult(null);
    setJobTitle("");
    setCompanyName("");

    showMessage("You have been logged out.");
  };

  // ===================================================
  // RESUME UPLOAD
  // ===================================================

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedExtensions = ["pdf", "docx", "txt"];

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      showMessage(
        "Please upload a PDF, DOCX or TXT file.",
        "error"
      );

      event.target.value = "";
      return;
    }

    const formData = new FormData();

    formData.append("resume", file);

    setUploading(true);
    setMessage("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/resume/upload`,
        formData,
        {
          headers: {
            ...getHeaders(token),
            "Content-Type": "multipart/form-data",
          },
        }
      );

      showMessage(
        response.data.message || "Resume uploaded successfully."
      );

      const updated = await axios.get(
        `${API_BASE_URL}/resume/my-resumes`,
        { headers: getHeaders(token) }
      );

      const updatedResumes = Array.isArray(updated.data)
        ? updated.data
        : updated.data.resumes || [];

      setResumes(updatedResumes);

      if (response.data.resume?._id) {
        await handleViewResume(response.data.resume._id);
      }

      setActivePage("resumes");
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          "Unable to upload resume.",
        "error"
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // ===================================================
  // REFRESH RESUME HISTORY
  // ===================================================

  const refreshResumes = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/resume/my-resumes`,
        { headers: getHeaders(token) }
      );

      const data = response.data;

      setResumes(
        Array.isArray(data) ? data : data.resumes || []
      );
    } catch (error) {
      console.error("Resume refresh failed:", error);
    }
  };

  // ===================================================
  // VIEW INDIVIDUAL RESUME
  // ===================================================

  const handleViewResume = async (resumeId) => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_BASE_URL}/resume/${resumeId}`,
        { headers: getHeaders(token) }
      );

      const resume =
        response.data.resume || response.data;

      setSelectedResume(resume);

      setJobDescription("");
      setJobMatchResult(null);
      setJobTitle("");
      setCompanyName("");

      setActivePage("analytics");
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          "Unable to load resume details.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
 // VIEW INDIVIDUAL RESUME
  // ===================================================


  // ===================================================
  // EDIT RESUME
  // ===================================================

  const openEditModal = (resume) => {
    setEditingResume(resume);
    setEditFileName(resume.fileName || "");
    setEditDomain(resume.domain || "software");
  };

  const handleSaveEdit = async () => {
    if (!editingResume) return;

    try {
      const response = await axios.put(
        `${API_BASE_URL}/resume/${editingResume._id}`,
        {
          fileName: editFileName,
          domain: editDomain,
        },
        { headers: getHeaders(token) }
      );

      setEditingResume(null);

      if (selectedResume?._id === editingResume._id) {
        const updatedResume =
          response.data.resume || {
            ...selectedResume,
            fileName: editFileName,
            domain: editDomain,
          };

        setSelectedResume(updatedResume);
      }

      await refreshResumes();

      showMessage("Resume details updated successfully.");
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          "Unable to update resume.",
        "error"
      );
    }
  };

  // DELETE RESUME
const handleDeleteResume = async (resumeId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this resume?"
  );

  if (!confirmed) return;

  try {
    setLoading(true);

    await axios.delete(
      `${API_BASE_URL}/resume/${resumeId}`,
      { headers: getHeaders(token) }
    );

    setResumes((prev) =>
      prev.filter((resume) => resume._id !== resumeId)
    );

    if (selectedResume?._id === resumeId) {
      setSelectedResume(null);
    }

    showMessage("Resume deleted successfully.");
  } catch (error) {
    console.error("Resume deletion failed:", error);

    showMessage(
      error.response?.data?.message || "Unable to delete resume.",
      "error"
    );
  } finally {
    setLoading(false);
  }
};


  // ===================================================
  // JOB DESCRIPTION ANALYSIS
  // ===================================================

  const handleJobDescriptionAnalysis = () => {
    if (!selectedResume) {
      showMessage("Please select a resume first.", "error");
      return;
    }

    if (!jobDescription.trim()) {
      showMessage("Please enter a job description.", "error");
      return;
    }

    const result = analyzeJobDescription(
      getSkills(selectedResume),
      jobDescription
    );

    setJobMatchResult(result);

    showMessage("Job description analysis completed.");
  };

  // ===================================================
  // SAVE JOB MATCH
  // ===================================================

  const handleSaveJobMatch = async () => {
    if (!selectedResume || !jobMatchResult) {
      showMessage(
        "Please analyze a job description first.",
        "error"
      );
      return;
    }

    setSavingJobMatch(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/job-matches`,
        {
          resumeId: selectedResume._id,
          jobTitle: jobTitle.trim() || "Untitled Job",
          companyName: companyName.trim(),
          jobDescription,
          matchResult: jobMatchResult,
        },
        {
          headers: getHeaders(token),
        }
      );

      showMessage(
        response.data.message ||
          "Job match analysis saved successfully."
      );
    } catch (error) {
      showMessage(
        error.response?.data?.message ||
          "Unable to save job match analysis.",
        "error"
      );
    } finally {
      setSavingJobMatch(false);
    }
  };

  const clearJobMatch = () => {
    setJobDescription("");
    setJobMatchResult(null);
    setJobTitle("");
    setCompanyName("");
  };

  // ===================================================
  // DASHBOARD STATISTICS
  // ===================================================

  const totalResumes = resumes.length;

  const latestResume = resumes[0];

  const latestScore = latestResume
    ? getScore(latestResume)
    : 0;

  const allSkills = uniqueSkills(
    resumes.flatMap((resume) => getSkills(resume))
  );

  const totalUniqueSkills = allSkills.length;

  // ===================================================
  // SELECTED RESUME ANALYTICS
  // ===================================================

  const selectedSkills = useMemo(
    () => getSkills(selectedResume),
    [selectedResume]
  );

  const skillCategories = useMemo(
    () => categorizeSkills(selectedSkills),
    [selectedSkills]
  );

  const selectedScore = getScore(selectedResume);

  const resumeInsights = selectedResume
    ? generateResumeInsights(selectedResume)
    : { strengths: [], improvements: [] };

  const skillGap = selectedResume
    ? analyzeSkillGap(selectedSkills, targetRole)
    : null;

  const learningRoadmap = skillGap
    ? generateLearningRoadmap(skillGap.missing)
    : [];
    // =====================================================
// ENHANCED SKILL GAP DETAILS
// =====================================================

const skillGapDetails = skillGap
  ? skillGap.missing.map((skill) => ({
      name: skill,
      ...(SKILL_DETAILS[skill] || {
        importance: "Medium",
        reason: `Learning ${skill} will improve your readiness for your target role.`,
        topics: [`${skill} fundamentals`, `${skill} practical applications`],
        priority: 2,
      }),
    })).sort((a, b) => a.priority - b.priority)
  : [];
  // ===================================================
  // AUTHENTICATION SCREEN
  // ===================================================

  if (initializing) {
    return (
      <div
        style={{
          ...styles.app,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading AI Career Copilot...
      </div>
    );
  }

  if (!token && showLanding) {
  return (
    <PublicLandingPage
      onGetStarted={() => {
        setAuthMode("signup");
        setShowLanding(false);
      }}
      onLogin={() => {
        setAuthMode("login");
        setShowLanding(false);
      }}
    />
  );
}

if (!token) {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <h1
            style={{
              fontSize: "27px",
              marginBottom: "8px",
              color: "#c4b5fd",
            }}
          >
            AI Career Copilot
          </h1>

          <p style={styles.muted}>
            Your personal career intelligence platform.
          </p>

          {message && (
            <div
              style={{
                padding: "12px",
                marginTop: "15px",
                marginBottom: "15px",
                borderRadius: "8px",
                background:
                  messageType === "error"
                    ? "#481e2c"
                    : "#173b34",
                color:
                  messageType === "error"
                    ? "#fca5a5"
                    : "#86efac",
                fontSize: "13px",
              }}
            >
              {message}
            </div>
          )}

          <h2 style={{ marginTop: "28px" }}>
            {authMode === "login"
              ? "Welcome Back"
              : "Create Your Account"}
          </h2>

          <form onSubmit={handleAuthentication}>
            {authMode === "signup" && (
              <>
                <label style={styles.label}>Full Name</label>

                <input
                  style={styles.input}
                  name="name"
                  value={authData.name}
                  onChange={handleAuthChange}
                  placeholder="Enter your name"
                  required
                />
              </>
            )}

            <label style={styles.label}>Email Address</label>

            <input
              style={styles.input}
              name="email"
              type="email"
              value={authData.email}
              onChange={handleAuthChange}
              placeholder="Enter your email"
              required
            />

            <label style={styles.label}>Password</label>

            <input
              style={styles.input}
              name="password"
              type="password"
              value={authData.password}
              onChange={handleAuthChange}
              placeholder="Enter your password"
              minLength={8}
              required
            />

            <button
              type="submit"
              style={{
                ...styles.button,
                width: "100%",
                marginTop: "8px",
                padding: "13px",
              }}
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : authMode === "login"
                ? "Login"
                : "Create Account"}
            </button>
          </form>

          <p
            style={{
              textAlign: "center",
              marginTop: "22px",
              fontSize: "13px",
              color: "#a5b4cc",
            }}
          >
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "signup" : "login"
                );

                setMessage("");
              }}
              style={{
                background: "none",
                border: "none",
                color: "#a5b4fc",
                cursor: "pointer",
                marginLeft: "6px",
              }}
            >
              {authMode === "login" ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ===================================================
  // SIDEBAR
  // ===================================================

  const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "resumes", label: "My Resumes", icon: "▤" },
  { id: "jobHistory", label: "Job Match History", icon: "▣" },
  { id: "learningProgress", label: "Learning Progress", icon: "▦" },
  { id: "careerAssistant", label: "AI Career Assistant", icon: "🤖" },
  { id: "jobApplications", label: "Job Application Tracker", icon: "💼" },
  { id: "profile", label: "Profile", icon: "◉" },
  { id: "settings", label: "Settings", icon: "⚙" }
];

  // ===================================================
  // PAGE CONTENT
  // ===================================================

  const renderDashboard = () => (
    <>
      <SectionTitle
        title={`Welcome back, ${user?.name || "User"}!`}
        subtitle="Here's an overview of your career workspace."
      />
      

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "15px",
        }}
      >
        <StatCard
          title="Total Resumes"
          value={totalResumes}
          subtitle="Resumes uploaded"
        />

        <StatCard
          title="Latest ATS Score"
          value={`${latestScore}%`}
          subtitle="Most recently uploaded resume"
        />

        <StatCard
          title="Unique Skills"
          value={totalUniqueSkills}
          subtitle="Across your resume collection"
        />
      </div>

      <div
        style={{
          ...styles.card,
          marginTop: "25px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "15px",
            alignItems: "center",
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 7px" }}>
              Your Resume Workspace
            </h3>

            <p style={styles.muted}>
              Upload a resume or explore your existing resume analytics.
            </p>
          </div>

          <button
            style={styles.button}
            onClick={() => setActivePage("resumes")}
          >
            Manage Resumes
          </button>
        </div>
      </div>

      <SectionTitle
        title="Individual Resume Analytics"
        subtitle="Select a resume to view its own detailed analytics."
      />

      {resumes.length === 0 ? (
        <div style={styles.card}>
          <p style={styles.muted}>
            You haven't uploaded any resumes yet.
          </p>
          

          <button
            style={styles.button}
            onClick={() => setActivePage("resumes")}
          >
            Upload Your First Resume
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "15px",
          }}
        >
          {resumes.map((resume) => (
            <div key={resume._id} style={styles.card}>
              <h3
                style={{
                  fontSize: "15px",
                  overflowWrap: "anywhere",
                }}
              >
                {resume.fileName || "Untitled Resume"}
              </h3>

              <p style={styles.muted}>
                {resume.domain || "Not specified"}
              </p>

              <h2
                style={{
                  fontSize: "30px",
                  color: "#a5b4fc",
                  margin: "15px 0",
                }}
              >
                {getScore(resume)}%
              </h2>

              <p style={styles.muted}>ATS-style score</p>

              <button
                style={{
                  ...styles.button,
                  width: "100%",
                  marginTop: "12px",
                }}
                onClick={() => handleViewResume(resume._id)}
              >
                View Individual Analytics
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );

  // ===================================================
  // MY RESUMES PAGE
  // ===================================================

  const renderResumes = () => (
    <>
      <SectionTitle
        title="My Resumes"
        subtitle="Upload, manage and analyze your resumes."
      />

      <div style={styles.card}>
        <h3>Upload New Resume</h3>

        <p style={styles.muted}>
          Supported formats: PDF, DOCX and TXT.
        </p>

        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleResumeUpload}
          disabled={uploading}
          style={{
            marginTop: "15px",
            color: "#cbd5e1",
            maxWidth: "100%",
          }}
        />

        {uploading && (
          <p style={{ color: "#a5b4fc" }}>
            Uploading and analyzing your resume...
          </p>
        )}
      </div>

      <div style={styles.card}>
        <h3>Resume History</h3>

        {resumes.length === 0 ? (
          <p style={styles.muted}>
            No resumes uploaded yet.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "600px",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ color: "#a5b4cc", textAlign: "left" }}>
                  <th style={{ padding: "13px" }}>Resume</th>
                  <th style={{ padding: "13px" }}>Domain</th>
                  <th style={{ padding: "13px" }}>ATS Score</th>
                  <th style={{ padding: "13px" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {resumes.map((resume) => (
                  <tr
                    key={resume._id}
                    style={{
                      borderTop: "1px solid #29334d",
                    }}
                  >
                    <td
                      style={{
                        padding: "15px 13px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {resume.fileName}
                    </td>

                    <td style={{ padding: "15px 13px" }}>
                      {resume.domain || "Not specified"}
                    </td>

                    <td style={{ padding: "15px 13px" }}>
                      <span style={{ color: "#a5b4fc" }}>
                        {getScore(resume)}%
                      </span>
                    </td>

                    <td style={{ padding: "15px 13px" }}>
                      <div
                        style={{
                          display: "flex",
                          gap: "7px",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          style={styles.button}
                          onClick={() =>
                            handleViewResume(resume._id)
                          }
                        >
                          View
                        </button>

                        <button
                          style={styles.secondaryButton}
                          onClick={() => openEditModal(resume)}
                        >
                          Edit
                        </button>

                        <button
                          style={styles.dangerButton}
                          onClick={() =>
                            handleDeleteResume(resume._id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  // ===================================================
  // INDIVIDUAL RESUME ANALYTICS
  // ===================================================

  const renderAnalytics = () => {
    if (!selectedResume) {
      return (
        <div style={styles.card}>
          <p>No resume selected.</p>

          <button
            style={styles.button}
            onClick={() => setActivePage("resumes")}
          >
            Go to My Resumes
          </button>
        </div>
      );
    }

    return (
      <>
        <SectionTitle
          title="Individual Resume Analytics"
          subtitle={`Detailed analysis for ${selectedResume.fileName || "your resume"}`}
        />

        {/* OVERVIEW */}

        <div style={styles.card}>
          <h3>Resume Overview</h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "15px",
              marginTop: "20px",
            }}
          >
            <div>
              <p style={styles.muted}>Resume Name</p>

              <strong>{selectedResume.fileName}</strong>
            </div>

            <div>
              <p style={styles.muted}>Domain</p>

              <strong>
                {selectedResume.domain || "Not specified"}
              </strong>
            </div>

            <div>
              <p style={styles.muted}>Detected Skills</p>

              <strong>{selectedSkills.length}</strong>
            </div>

            <div>
              <p style={styles.muted}>ATS-style Score</p>

              <strong
                style={{
                  fontSize: "23px",
                  color: "#a5b4fc",
                }}
              >
                {selectedScore}%
              </strong>
            </div>
          </div>
        </div>

                {/* ATS SCORE BREAKDOWN */}

        <div style={styles.card}>
          <h3>ATS Score Breakdown</h3>

          <p style={styles.muted}>
            Understand how your resume score is calculated.
          </p>

          {selectedResume?.aiResult?.scoreBreakdown ? (
            <div style={{ marginTop: "20px" }}>
              {[
                {
                  label: "Technical Skill Coverage",
                  key: "skillScore",
                  max: 25,
                },
                {
                  label: "Skill Category Diversity",
                  key: "categoryScore",
                  max: 20,
                },
                {
                  label: "Resume Section Completeness",
                  key: "structureScore",
                  max: 25,
                },
                {
                  label: "Projects & Achievements",
                  key: "projectScore",
                  max: 20,
                },
                {
                  label: "Resume Content Quality",
                  key: "contentScore",
                  max: 10,
                },
              ].map((item) => {
                const value =
                  selectedResume.aiResult.scoreBreakdown[item.key] || 0;

                return (
                  <div key={item.key} style={{ marginBottom: "20px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                      }}
                    >
                      <strong>{item.label}</strong>
                      <span style={{ color: "#a5b4fc" }}>
                        {value}/{item.max}
                      </span>
                    </div>

                    <div
                      style={{
                        height: "10px",
                        background: "#29334d",
                        borderRadius: "10px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, (value / item.max) * 100)
                          )}%`,
                          height: "100%",
                          background: "#818cf8",
                          borderRadius: "10px",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={styles.muted}>
              Score breakdown is unavailable for this resume.
              Upload it again to generate detailed scoring.
            </p>
          )}
        </div>

        {/* SKILLS DISTRIBUTION */}

        <div style={styles.card}>
          <h3>Skills Distribution</h3>

          <p style={styles.muted}>
            Skill categories detected in this resume only.
          </p>

          {skillCategories.length > 0 ? (
            <div style={{ width: "100%", height: "300px", marginTop: "20px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={skillCategories}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 25,
                    left: 25,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#29334d"
                  />

                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    allowDecimals={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="category"
                    stroke="#94a3b8"
                    width={95}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#151c30",
                      border: "1px solid #34405c",
                      borderRadius: "8px",
                    }}
                  />

                  <Bar
                    dataKey="count"
                    fill="#818cf8"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={styles.muted}>
              No categorized skills available.
            </p>
          )}
        </div>

        {/* DETECTED SKILLS */}

        <div style={styles.card}>
          <h3>Detected Skills</h3>

          <SkillChips skills={selectedSkills} />
        </div>

        {/* SKILLS BY CATEGORY */}

        <div style={styles.card}>
          <h3>Skills by Category</h3>

          {skillCategories.length === 0 ? (
            <p style={styles.muted}>No categorized skills found.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "15px",
                marginTop: "15px",
              }}
            >
              {skillCategories.map((category) => (
                <div
                  key={category.category}
                  style={{
                    background: "#0d1426",
                    border: "1px solid #29334d",
                    borderRadius: "10px",
                    padding: "15px",
                  }}
                >
                  <h4 style={{ marginTop: 0 }}>
                    {category.category}
                  </h4>

                  <p style={styles.muted}>
                    {category.count} skills
                  </p>

                  <SkillChips skills={category.skills} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RESUME INSIGHTS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "15px",
          }}
        >
          {/* GEMINI AI RESUME INSIGHTS */}
{(() => {
  const ai = selectedResume?.aiResult;

  const strengths =
    ai?.strengths?.length > 0
      ? ai.strengths
      : resumeInsights.strengths || [];

  const improvements =
    ai?.improvements?.length > 0
      ? ai.improvements
      : ai?.weaknesses?.length > 0
        ? ai.weaknesses
        : resumeInsights.improvements || [];

  return (
    <>
      <div style={styles.card}>
        <h3 style={{ color: "#a78bfa" }}>
          ✨ AI Career Recommendation
        </h3>

        <p style={styles.muted}>
          Suggested Role:{" "}
          <strong>{ai?.role || "Not available"}</strong>
        </p>

        <p style={styles.muted}>
          AI Model: {ai?.aiModel || selectedResume?.aiModel || "Gemini"}
        </p>

        <p style={styles.muted}>
          AI Enhanced: {ai?.aiEnhanced ? "Yes ✓" : "No"}
        </p>
      </div>

      <div style={styles.card}>
        <h3 style={{ color: "#86efac" }}>
          ✓ AI-Identified Resume Strengths
        </h3>

        {strengths.length > 0 ? (
          strengths.map((item, index) => (
            <p key={index} style={styles.muted}>
              ✓ {item}
            </p>
          ))
        ) : (
          <p style={styles.muted}>No strengths available yet.</p>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={{ color: "#fbbf24" }}>
          ⚡ Areas to Improve
        </h3>

        {improvements.length > 0 ? (
          improvements.map((item, index) => (
            <p key={index} style={styles.muted}>
              • {item}
            </p>
          ))
        ) : (
          <p style={styles.muted}>No improvement suggestions available yet.</p>
        )}
      </div>
    </>
  );
})()}
        </div>

        {/* TARGET ROLE SKILL GAP */}

        <div style={styles.card}>
          <h3>Target Role Skill Gap Analysis</h3>

          <p style={styles.muted}>
            Compare the skills detected in this resume with a target role.
          </p>

          <label style={styles.label}>Select Target Role</label>

          <select
            style={styles.input}
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
          >
            {Object.keys(ROLE_REQUIREMENTS).map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <strong>Skill Match</strong>

            <strong style={{ color: "#a5b4fc" }}>
              {skillGap.percentage}%
            </strong>
          </div>

          <div
            style={{
              height: "10px",
              background: "#29334d",
              borderRadius: "20px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${skillGap.percentage}%`,
                background: "#818cf8",
                borderRadius: "20px",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
              gap: "12px",
              marginTop: "20px",
            }}
          >
            <StatCard
              title="Required Skills"
              value={skillGap.totalRequired}
              subtitle="For selected role"
            />

            <StatCard
              title="Matched Skills"
              value={skillGap.matched.length}
              subtitle="Detected in resume"
            />

            <StatCard
              title="Missing Skills"
              value={skillGap.missing.length}
              subtitle="Not detected in resume"
            />
          </div>

          <h4 style={{ color: "#86efac", marginTop: "25px" }}>
            Matched Skills
          </h4>

          <SkillChips skills={skillGap.matched} />

          <h4 style={{ color: "#fbbf24", marginTop: "25px" }}>
  Skills to Develop
</h4>

{skillGapDetails.length === 0 ? (
  <p style={styles.muted}>
    Great! No missing skills identified for this role.
  </p>
) : (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "15px",
      marginTop: "15px",
    }}
  >
    {skillGapDetails.map((item) => (
      <div
        key={item.name}
        style={{
          background: "#0d1426",
          border: "1px solid #34405c",
          borderRadius: "12px",
          padding: "18px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          {item.name}
        </h3>

        <span
          style={{
            display: "inline-block",
            padding: "5px 10px",
            borderRadius: "20px",
            fontSize: "11px",
            background:
              item.importance === "High"
                ? "#48212b"
                : item.importance === "Medium"
                ? "#49391d"
                : "#1e3a46",
            color:
              item.importance === "High"
                ? "#fca5a5"
                : item.importance === "Medium"
                ? "#fcd34d"
                : "#67e8f9",
          }}
        >
          {item.importance} Importance
        </span>

        <p style={styles.muted}>
          {item.reason}
        </p>

        <h4>Topics to Learn</h4>

        <ul style={styles.muted}>
          {item.topics.map((topic, index) => (
            <li key={index} style={{ marginBottom: "7px" }}>
              {topic}
            </li>
          ))}
        </ul>

        <p style={{ color: "#a5b4fc", fontSize: "12px" }}>
          Priority: {item.priority}
        </p>
      </div>
    ))}
  </div>
)}

          <p style={styles.muted}>
            Note: Missing skills are skills not detected in the uploaded
            resume. This does not necessarily mean you do not know them.
          </p>
        </div>

        {/* JOB DESCRIPTION MATCHER */}

        <div style={styles.card}>
          <h3>Job Description Matcher</h3>

          <p style={styles.muted}>
            Compare this resume with a job description and identify
            matching and missing skills.
          </p>

          <label style={styles.label}>Job Title</label>

          <input
            style={styles.input}
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            placeholder="Example: Software Engineer"
          />

          <label style={styles.label}>Company Name</label>

          <input
            style={styles.input}
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="Example: Google"
          />

          <label style={styles.label}>Paste Job Description</label>

          <textarea
            style={styles.textarea}
            value={jobDescription}
            onChange={(event) =>
              setJobDescription(event.target.value)
            }
            placeholder="Paste the complete job description here..."
          />

          <button
            style={{
              ...styles.button,
              marginTop: "15px",
            }}
            onClick={handleJobDescriptionAnalysis}
          >
            Analyze Job Match
          </button>

          {jobMatchResult && (
            <div style={{ marginTop: "25px" }}>
              <div style={styles.card}>
                <h3>Job Match Result</h3>

                <h1
                  style={{
                    fontSize: "45px",
                    color: "#a5b4fc",
                    margin: "15px 0",
                  }}
                >
                  {jobMatchResult.matchPercentage}%
                </h1>

                <p style={styles.muted}>
                  Detected resume skill overlap
                </p>

                <div
                  style={{
                    height: "10px",
                    background: "#29334d",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${jobMatchResult.matchPercentage}%`,
                      height: "100%",
                      background: "#818cf8",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "12px",
                    marginTop: "20px",
                  }}
                >
                  <StatCard
                    title="Required Skills"
                    value={jobMatchResult.requiredSkills.length}
                    subtitle="Recognized keywords"
                  />

                  <StatCard
                    title="Matched Skills"
                    value={jobMatchResult.matchedSkills.length}
                    subtitle="Found in resume"
                  />

                  <StatCard
                    title="Missing Skills"
                    value={jobMatchResult.missingSkills.length}
                    subtitle="Not detected"
                  />
                </div>
              </div>

              <h4 style={{ color: "#86efac" }}>
                Matched Skills
              </h4>

              <SkillChips skills={jobMatchResult.matchedSkills} />

              <h4 style={{ color: "#fbbf24", marginTop: "22px" }}>
                Missing Skills
              </h4>

              <SkillChips skills={jobMatchResult.missingSkills} />

              <div style={styles.card}>
                <h4>Recommendations</h4>

                {jobMatchResult.recommendations.map((item, index) => (
                  <p key={index} style={styles.muted}>
                    • {item}
                  </p>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <button
                  style={styles.button}
                  onClick={handleSaveJobMatch}
                  disabled={savingJobMatch}
                >
                  {savingJobMatch
                    ? "Saving..."
                    : "Save Job Match"}
                </button>

                <button
                  style={styles.secondaryButton}
                  onClick={clearJobMatch}
                >
                  Clear Analysis
                </button>
              </div>
            </div>
          )}

          <p style={{ ...styles.muted, marginTop: "20px" }}>
            This version uses keyword-based matching. The match percentage
            represents detected skill overlap, not a guarantee of job
            suitability.
          </p>
        </div>

        {/* LEARNING ROADMAP */}

        {/* LEARNING ROADMAP */}

<div style={styles.card}>
  <h3>Personalized Learning Roadmap</h3>

  <p style={styles.muted}>
    Your learning roadmap is generated from the missing skills
    identified for your selected target role.
  </p>

  <div
    style={{
      background: "#202a42",
      padding: "14px",
      borderRadius: "9px",
      marginTop: "15px",
      marginBottom: "15px",
    }}
  >
    <p style={styles.muted}>Learning path for</p>

    <strong style={{ color: "#c4b5fd" }}>
      {targetRole}
    </strong>

    <p style={styles.muted}>
      {learningRoadmap.length} skills identified for development
    </p>
  </div>

          {learningRoadmap.length === 0 ? (
            <p style={{ color: "#86efac" }}>
              All listed skills for this role were detected in your resume.
            </p>
          ) : (
            learningRoadmap.map((item) => (
              <div
                key={item.skill}
                style={{
                  padding: "16px",
                  marginTop: "14px",
                  background: "#0d1426",
                  border: "1px solid #29334d",
                  borderRadius: "10px",
                }}
              >
                <h4 style={{ color: "#c4b5fd", marginTop: 0 }}>
                  Step {item.step}: {item.skill}
                </h4>

                <p style={styles.muted}>
                  <strong>Objective:</strong> {item.objective}
                </p>

                <p style={styles.muted}>
                  <strong>Practice:</strong> {item.practice}
                </p>

                <p style={styles.muted}>
                  <strong>Mini Project:</strong> {item.project}
                </p>
              </div>
            ))
          )}
        </div>

        <button
          style={styles.secondaryButton}
          onClick={() => setActivePage("resumes")}
        >
          ← Back to My Resumes
        </button>
      </>
    );
  };

  // ===================================================
  // PROFILE PAGE
  // ===================================================

  const renderProfile = () => (
    <>
      <SectionTitle
        title="My Profile"
        subtitle="Your account information."
      />

      <div style={styles.card}>
        <div style={{ marginBottom: "20px" }}>
          <p style={styles.muted}>Full Name</p>

          <h3>{user?.name || "Not available"}</h3>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <p style={styles.muted}>Email Address</p>

          <h3>{user?.email || "Not available"}</h3>
        </div>

        <div>
          <p style={styles.muted}>Account ID</p>

          <p style={{ overflowWrap: "anywhere" }}>
            {user?._id || user?.id || "Not available"}
          </p>
        </div>
      </div>
    </>
  );

  // ===================================================
  // SETTINGS PAGE
  // ===================================================

  const renderSettings = () => (
    <>
      <SectionTitle
        title="Settings"
        subtitle="Manage your account and session."
      />

      <div style={styles.card}>
        <h3>Account Settings</h3>

        <p style={styles.muted}>
          You are currently logged in as {user?.email}.
        </p>

        <button
          style={{
            ...styles.dangerButton,
            marginTop: "15px",
            padding: "12px 20px",
          }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <div style={styles.card}>
        <h3>About AI Career Copilot</h3>

        <p style={styles.muted}>
          AI Career Copilot helps users organize resumes, review detected
          skills, compare resume skills with job descriptions and explore
          suggested learning paths.
        </p>
      </div>
    </>
  );

  // ===================================================
  // PAGE ROUTER
  // ===================================================

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return renderDashboard();

      case "resumes":
        return renderResumes();

      case "jobHistory":
        return <JobMatchHistory token={token} />;
      
      case "jobApplications":
        return <JobApplicationTracker token={token} />;

      case "learningProgress":
        return <LearningProgressTracker token={token} />;

      case "analytics":
        return renderAnalytics();

      case "profile":
        return renderProfile();

      case "settings":
        return renderSettings();
      case "careerAssistant":
        return (
    <CareerAssistant
      token={token}
      resumeText={selectedResume?.resumeText || ""}
      skills={selectedSkills}
      targetRole={targetRole}
      missingSkills={skillGap?.missing || []}
      jobDescription={jobDescription}
    />
  );

      default:
        return renderDashboard();
    }
  };

  // ===================================================
  // MAIN LAYOUT
  // ===================================================

  return (
    <div style={styles.app}>
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
        }}
      >
        {/* SIDEBAR */}

        <aside
          style={{
            width: "230px",
            minWidth: "230px",
            background: "#11182a",
            borderRight: "1px solid #29334d",
            padding: "22px 14px",
            boxSizing: "border-box",
          }}
        >
          <h2
            style={{
              color: "#a5b4fc",
              fontSize: "19px",
              paddingLeft: "10px",
              marginBottom: "35px",
            }}
          >
            Career Copilot
          </h2>

          <p
            style={{
              ...styles.muted,
              paddingLeft: "10px",
              fontSize: "10px",
              letterSpacing: "1px",
            }}
          >
            WORKSPACE
          </p>

          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setMessage("");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                width: "100%",
                padding: "13px 12px",
                marginTop: "5px",
                border: "none",
                borderRadius: "8px",
                background:
                  activePage === item.id
                    ? "#292b55"
                    : "transparent",
                color:
                  activePage === item.id
                    ? "#c4b5fd"
                    : "#a5b4cc",
                textAlign: "left",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              <span style={{ fontSize: "18px" }}>
                {item.icon}
              </span>

              {item.label}
            </button>
          ))}

          <div
            style={{
              borderTop: "1px solid #29334d",
              marginTop: "35px",
              paddingTop: "20px",
            }}
          >
            <p style={{ ...styles.muted, paddingLeft: "10px" }}>
              Signed in as
            </p>

            <p
              style={{
                paddingLeft: "10px",
                fontSize: "13px",
                overflowWrap: "anywhere",
              }}
            >
              {user?.name || user?.email}
            </p>

            <button
              onClick={handleLogout}
              style={{
                ...styles.dangerButton,
                width: "100%",
                marginTop: "15px",
              }}
            >
              Logout
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <main
          style={{
            flex: 1,
            minWidth: 0,
            padding: "28px",
            boxSizing: "border-box",
          }}
        >
          {/* TOP BAR */}

          <header
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "30px",
              paddingBottom: "20px",
              borderBottom: "1px solid #29334d",
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: "19px" }}>
                {navigation.find((item) => item.id === activePage)
                  ?.label || "Resume Analytics"}
              </h2>

              <p style={styles.muted}>
                AI Career Copilot Workspace
              </p>
            </div>

            <div
              style={{
                background: "#202a42",
                padding: "9px 14px",
                borderRadius: "20px",
                color: "#c4b5fd",
                fontSize: "12px",
              }}
            >
              {user?.name || "User"}
            </div>
          </header>

          {/* GLOBAL MESSAGE */}

          {message && (
            <div
              style={{
                padding: "13px 16px",
                marginBottom: "22px",
                borderRadius: "9px",
                background:
                  messageType === "error"
                    ? "#481e2c"
                    : "#173b34",
                color:
                  messageType === "error"
                    ? "#fca5a5"
                    : "#86efac",
                fontSize: "13px",
              }}
            >
              {message}

              <button
                onClick={() => setMessage("")}
                style={{
                  float: "right",
                  background: "none",
                  border: "none",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
          )}

          {loading && (
            <p style={{ color: "#a5b4fc" }}>
              Loading...
            </p>
          )}

          {renderPage()}
          
        </main>
      </div>

      {/* EDIT RESUME MODAL */}

      {editingResume && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              ...styles.card,
              width: "100%",
              maxWidth: "430px",
              margin: 0,
            }}
          >
            <h3>Edit Resume Details</h3>

            <label style={styles.label}>Resume Name</label>

            <input
              style={styles.input}
              value={editFileName}
              onChange={(event) =>
                setEditFileName(event.target.value)
              }
            />

            <label style={styles.label}>Domain</label>

            <select
              style={styles.input}
              value={editDomain}
              onChange={(event) =>
                setEditDomain(event.target.value)
              }
            >
              {DOMAINS.map((domain) => (
                <option
                  key={domain.value}
                  value={domain.value}
                >
                  {domain.label}
                </option>
              ))}
            </select>

            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "flex-end",
              }}
            >
              <button
                style={styles.secondaryButton}
                onClick={() => setEditingResume(null)}
              >
                Cancel
              </button>

              <button
                style={styles.button}
                onClick={handleSaveEdit}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}