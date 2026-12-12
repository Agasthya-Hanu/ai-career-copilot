import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function CareerAssistant({
  token,
  resumeText = "",
  skills = [],
  targetRole = "",
  missingSkills = [],
  jobDescription = "",
  learningProgress = ""
}) {

  console.log(
  "CAREER ASSISTANT UPDATED PROPS:",
  JSON.stringify({
    resumeTextLength: resumeText?.length,
    skillsCount: skills?.length,
    skills,
    targetRole,
    missingSkills,
    jobDescriptionLength: jobDescription?.length,
  })
);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchedLearningProgress, setFetchedLearningProgress] = useState("");

  // FETCH ACTUAL LEARNING PROGRESS FROM MONGODB
  useEffect(() => {
    const fetchLearningProgress = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/learning-progress/my-progress`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const progress = response.data.progress;
        const tasks = progress?.tasks || [];

        const completedTasks = tasks.filter(
          (task) => task.status === "completed"
        ).length;

        const completedSubtopics = tasks.reduce(
          (total, task) =>
            total +
            (task.subtopics || []).filter(
              (subtopic) => subtopic.status === "completed"
            ).length,
          0
        );

        const totalSubtopics = tasks.reduce(
          (total, task) =>
            total + (task.subtopics || []).length,
          0
        );

        const summary = {
          totalTopics: tasks.length,
          completedTopics: completedTasks,
          pendingTopics: tasks.filter(
            (task) => task.status === "pending"
          ).length,
          inProgressTopics: tasks.filter(
            (task) => task.status === "in-progress"
          ).length,
          completedSubtopics,
          totalSubtopics,
          totalStudySeconds: progress?.totalSeconds || 0,

          topics: tasks.map((task) => ({
            title: task.title,
            category: task.category,
            status: task.status,

            subtopics: (task.subtopics || []).map((subtopic) => ({
              title: subtopic.title,
              status: subtopic.status,
              studySeconds: subtopic.totalSeconds || 0,
            })),
          })),
        };

        setFetchedLearningProgress(
          JSON.stringify(summary, null, 2)
        );

      } catch (error) {
        console.error(
          "Learning progress fetch error:",
          error
        );

        setFetchedLearningProgress(
          "Learning progress is currently unavailable."
        );
      }
    };

    if (token) {
      fetchLearningProgress();
    }
  }, [token]);

  // SUGGESTED QUESTIONS
  const suggestedQuestions = [
    "How can I improve my resume?",
    "What skills should I learn for my target role?",
    "Create a learning plan for me.",
    "How can I prepare for a software engineering interview?",
    "Analyze my current career progress."
  ];

  // SEND MESSAGE TO GEMINI
  const sendMessage = async (customQuestion) => {
    const userQuestion = (customQuestion || question).trim();

    if (!userQuestion || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion }
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/ai/career-assistant`,
        {
          question: userQuestion,
          resume_text: resumeText,
          skills,
          target_role: targetRole,
          missing_skills: missingSkills,
          job_description: jobDescription,

          learning_progress:
            fetchedLearningProgress || learningProgress
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          timeout: 65000
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
          model: response.data.model
        }
      ]);

    } catch (err) {
      console.error("Career Assistant Error:", err);

      const errorMessage =
        err.response?.data?.message ||
        "Unable to connect to the AI Career Assistant. Please try again.";

      setError(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.heading}>
            AI Career Assistant
          </h2>

          <p style={styles.subtitle}>
            Your personal AI-powered career guidance companion.
          </p>
        </div>

        <span style={styles.status}>
          ● AI Assistant
        </span>
      </div>

      {/* CAREER CONTEXT */}
      <div style={styles.contextCard}>
        <h4 style={styles.contextHeading}>
          Your Career Context
        </h4>

        <div style={styles.contextGrid}>
          <div>
            <span style={styles.label}>Target Role</span>
            <strong>{targetRole || "Not selected"}</strong>
          </div>

          <div>
            <span style={styles.label}>Detected Skills</span>
            <strong>{skills.length}</strong>
          </div>

          <div>
            <span style={styles.label}>Missing Skills</span>
            <strong>{missingSkills.length}</strong>
          </div>

          <div>
            <span style={styles.label}>Learning Progress</span>
            <strong>
              {fetchedLearningProgress
                ? "Connected"
                : "Loading..."}
            </strong>
          </div>
        </div>
      </div>

      {/* CHAT AREA */}
      <div style={styles.chatBox}>

        {messages.length === 0 && (
          <div style={styles.welcome}>
            <div style={styles.robot}>🤖</div>

            <h3>Hello! How can I help you?</h3>

            <p>
              Ask me about your resume, skills, career goals,
              learning roadmap, or job preparation.
            </p>

            <div style={styles.suggestions}>
              {suggestedQuestions.map((item, index) => (
                <button
                  key={index}
                  style={styles.suggestion}
                  onClick={() => sendMessage(item)}
                  disabled={loading}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              ...styles.messageRow,
              justifyContent:
                message.role === "user"
                  ? "flex-end"
                  : "flex-start"
            }}
          >
            <div
              style={{
                ...styles.message,
                ...(message.role === "user"
                  ? styles.userMessage
                  : styles.aiMessage)
              }}
            >
              <strong style={styles.messageLabel}>
                {message.role === "user"
                  ? "You"
                  : "AI Assistant"}
              </strong>

              <p style={styles.messageText}>
                {message.content}
              </p>

              {message.model && (
                <small style={styles.model}>
                  Powered by {message.model}
                </small>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={styles.loading}>
            🤖 AI Assistant is thinking...
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}
      </div>

      {/* MESSAGE INPUT */}
      <div style={styles.inputArea}>
        <input
          type="text"
          placeholder="Ask anything about your career..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          disabled={loading}
          style={styles.input}
        />

        <button
          onClick={() => sendMessage()}
          disabled={loading || !question.trim()}
          style={{
            ...styles.sendButton,
            opacity:
              loading || !question.trim() ? 0.6 : 1
          }}
        >
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "25px",
    color: "#f8fafc"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    flexWrap: "wrap",
    gap: "12px"
  },

  heading: {
    margin: 0,
    fontSize: "25px"
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: "8px"
  },

  status: {
    color: "#4ade80",
    fontSize: "13px"
  },

  contextCard: {
    background: "#1e293b",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "20px"
  },

  contextHeading: {
    marginTop: 0,
    marginBottom: "18px"
  },

  contextGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "20px"
  },

  label: {
    display: "block",
    color: "#94a3b8",
    fontSize: "12px",
    marginBottom: "7px"
  },

  chatBox: {
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "12px",
    padding: "20px",
    minHeight: "380px",
    maxHeight: "520px",
    overflowY: "auto"
  },

  welcome: {
    textAlign: "center",
    padding: "20px 10px"
  },

  robot: {
    fontSize: "42px"
  },

  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "10px",
    marginTop: "25px"
  },

  suggestion: {
    background: "#1e293b",
    color: "#c4b5fd",
    border: "1px solid #475569",
    borderRadius: "20px",
    padding: "10px 14px",
    cursor: "pointer"
  },

  messageRow: {
    display: "flex",
    marginBottom: "18px"
  },

  message: {
    maxWidth: "80%",
    padding: "14px",
    borderRadius: "12px",
    lineHeight: 1.6,
    overflowWrap: "anywhere"
  },

  userMessage: {
    background: "#4338ca"
  },

  aiMessage: {
    background: "#1e293b",
    border: "1px solid #334155"
  },

  messageLabel: {
    fontSize: "12px",
    color: "#c4b5fd"
  },

  messageText: {
    whiteSpace: "pre-wrap",
    marginBottom: "5px"
  },

  model: {
    color: "#94a3b8",
    fontSize: "10px"
  },

  loading: {
    color: "#c4b5fd",
    padding: "12px"
  },

  error: {
    color: "#f87171",
    padding: "12px"
  },

  inputArea: {
    display: "flex",
    gap: "10px",
    marginTop: "15px"
  },

  input: {
    flex: 1,
    minWidth: 0,
    padding: "15px",
    borderRadius: "10px",
    border: "1px solid #475569",
    background: "#1e293b",
    color: "white",
    outline: "none"
  },

  sendButton: {
    padding: "0 25px",
    border: "none",
    borderRadius: "10px",
    background: "#7c3aed",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer"
  }
};

export default CareerAssistant;