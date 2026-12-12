import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const styles = {
  card: {
    background: "#151c30",
    border: "1px solid #29334d",
    borderRadius: "13px",
    padding: "20px",
    marginBottom: "16px",
  },

  muted: {
    color: "#94a3b8",
    fontSize: "13px",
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

  button: {
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    background: "#6366f1",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },

  deleteButton: {
    padding: "9px 13px",
    borderRadius: "7px",
    border: "1px solid #7f303d",
    background: "#421e2a",
    color: "#fca5a5",
    cursor: "pointer",
  },
};

export default function JobMatchHistory({ token }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [error, setError] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // LOAD SAVED JOB MATCHES
  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_BASE_URL}/job-matches/my-matches`,
        { headers }
      );

      const data = response.data;

      setMatches(
        Array.isArray(data)
          ? data
          : data.matches || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load job match history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMatches();
    }
  }, [token]);

  // DELETE SAVED JOB MATCH
  const handleDelete = async (matchId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job match?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_BASE_URL}/job-matches/${matchId}`,
        { headers }
      );

      setMatches((previous) =>
        previous.filter((match) => match._id !== matchId)
      );

      if (selectedMatch?._id === matchId) {
        setSelectedMatch(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this job match."
      );
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // SKILL CHIPS
  const SkillChips = ({ skills }) => {
    if (!skills?.length) {
      return (
        <p style={styles.muted}>No skills available.</p>
      );
    }

    return (
      <div>
        {skills.map((skill, index) => (
          <span key={`${skill}-${index}`} style={styles.badge}>
            {skill}
          </span>
        ))}
      </div>
    );
  };

  // LOADING
  if (loading) {
    return (
      <div style={styles.card}>
        <p style={styles.muted}>
          Loading your job match history...
        </p>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div style={styles.card}>
        <p style={{ color: "#fca5a5" }}>{error}</p>

        <button style={styles.button} onClick={fetchMatches}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: "25px" }}>
        <h2 style={{ fontSize: "23px" }}>
          Job Match History
        </h2>

        <p style={styles.muted}>
          Review your previously saved job description analyses.
        </p>
      </div>

      {/* EMPTY STATE */}

      {matches.length === 0 && (
        <div style={styles.card}>
          <h3>No Saved Job Matches Yet</h3>

          <p style={styles.muted}>
            Your saved job description analyses will appear here.
          </p>
        </div>
      )}

      {/* HISTORY LIST */}

      {matches.map((match) => {
        const result = match.matchResult || {};

        const percentage =
          result.matchPercentage ?? 0;

        const resumeName =
          match.resumeId?.fileName || "Resume unavailable";

        return (
          <div key={match._id} style={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "15px",
              }}
            >
              <div>
                <h3 style={{ marginTop: 0 }}>
                  {match.jobTitle || "Untitled Job"}
                </h3>

                <p style={styles.muted}>
                  {match.companyName || "Company not specified"}
                </p>

                <p style={styles.muted}>
                  Resume: {resumeName}
                </p>

                <p style={styles.muted}>
                  Saved on: {formatDate(match.createdAt)}
                </p>
              </div>

              <div style={{ textAlign: "center" }}>
                <h2
                  style={{
                    color: "#a5b4fc",
                    fontSize: "30px",
                    margin: 0,
                  }}
                >
                  {percentage}%
                </h2>

                <p style={styles.muted}>
                  Skill Match
                </p>
              </div>
            </div>

            <div
              style={{
                height: "9px",
                background: "#29334d",
                borderRadius: "20px",
                overflow: "hidden",
                margin: "15px 0",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${percentage}%`,
                  background: "#818cf8",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                marginBottom: "15px",
              }}
            >
              <span style={styles.muted}>
                Matched: {result.matchedSkills?.length || 0}
              </span>

              <span style={styles.muted}>
                Missing: {result.missingSkills?.length || 0}
              </span>

              <span style={styles.muted}>
                Required: {result.requiredSkills?.length || 0}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button
                style={styles.button}
                onClick={() =>
                  setSelectedMatch(
                    selectedMatch?._id === match._id
                      ? null
                      : match
                  )
                }
              >
                {selectedMatch?._id === match._id
                  ? "Hide Details"
                  : "View Details"}
              </button>

              <button
                style={styles.deleteButton}
                onClick={() => handleDelete(match._id)}
              >
                Delete
              </button>
            </div>

            {/* EXPANDED DETAILS */}

            {selectedMatch?._id === match._id && (
              <div
                style={{
                  borderTop: "1px solid #29334d",
                  marginTop: "20px",
                  paddingTop: "18px",
                }}
              >
                <h4 style={{ color: "#86efac" }}>
                  Matched Skills
                </h4>

                <SkillChips
                  skills={result.matchedSkills}
                />

                <h4 style={{ color: "#fbbf24", marginTop: "22px" }}>
                  Missing Skills
                </h4>

                <SkillChips
                  skills={result.missingSkills}
                />

                <h4 style={{ marginTop: "22px" }}>
                  All Required Skills
                </h4>

                <SkillChips
                  skills={result.requiredSkills}
                />

                <h4 style={{ marginTop: "22px" }}>
                  Recommendations
                </h4>

                {result.recommendations?.length ? (
                  result.recommendations.map((item, index) => (
                    <p key={index} style={styles.muted}>
                      • {item}
                    </p>
                  ))
                ) : (
                  <p style={styles.muted}>
                    No recommendations available.
                  </p>
                )}

                <h4 style={{ marginTop: "22px" }}>
                  Original Job Description
                </h4>

                <div
                  style={{
                    background: "#0d1426",
                    padding: "15px",
                    borderRadius: "8px",
                    color: "#cbd5e1",
                    fontSize: "13px",
                    lineHeight: "1.7",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {match.jobDescription}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}