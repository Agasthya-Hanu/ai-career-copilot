console.log("AI RESUME ANALYZER FILE LOADED");
const analyzeResume = require("./aiAnalyzer");

const AI_ENGINE_URL =
  process.env.AI_ENGINE_URL || "http://127.0.0.1:8000";

const analyzeResumeWithAI = async (
  resumeText,
  skills,
  domain
) => {
  const baseAnalysis = analyzeResume(
    skills,
    domain,
    resumeText
  );

  const prompt = `
You are a strict, evidence-based professional resume analyst.

Analyze ONLY the information explicitly present in the candidate's resume.

CAREER DOMAIN:
${domain}

DETECTED SKILLS:
${skills.join(", ")}

RESUME CONTENT:
${resumeText.slice(0, 12000)}

STRICT RULES:

1. Never invent internships, employment, qualifications,
   achievements, certifications or experience.

2. Every strength must be supported by specific resume evidence.

3. Never describe a virtual internship as professional employment.

4. Never assume a project is incomplete or has a future date
   unless the resume explicitly establishes that fact.

5. Do not invent timeline inconsistencies.

6. Do not recommend skills already clearly demonstrated
   in the resume as missing skills.

7. Recommendations must be specific and actionable.

8. If information is insufficient, explicitly acknowledge it.

9. Do not make unsupported claims about project performance,
   user adoption or business impact.

Return ONLY valid JSON in this structure:

{
  "role": "Suitable professional role",
  "strengths": [
    "Evidence-based strength"
  ],
  "weaknesses": [
    "Evidence-based weakness"
  ],
  "improvements": [
    "Specific actionable recommendation"
  ]
}
`;

console.log("STRICT_RESUME_PROMPT_V2_ACTIVE");
  try {
    const response = await fetch(
      
      `${AI_ENGINE_URL}/ai/test`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt }),
        signal: AbortSignal.timeout(90000)
      }
    );
    

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${responseText.slice(0, 1500)}`
      );
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("AI Engine returned invalid JSON");
    }

    if (typeof data.response !== "string") {
      throw new Error(
        "AI Engine response is missing the response field"
      );
    }

    const cleanedResponse = data.response
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const aiAnalysis = JSON.parse(cleanedResponse);

    if (
      typeof aiAnalysis.role !== "string" ||
      !Array.isArray(aiAnalysis.strengths) ||
      !Array.isArray(aiAnalysis.weaknesses) ||
      !Array.isArray(aiAnalysis.improvements)
    ) {
      throw new Error("Invalid AI analysis structure");
    }

    return {
      ...baseAnalysis,
      role: aiAnalysis.role,
      strengths: aiAnalysis.strengths,
      weaknesses: aiAnalysis.weaknesses,
      improvements: aiAnalysis.improvements,
      aiEnhanced: true,
      aiModel: data.model
    };

  } catch (error) {
    console.error(
      "AI Resume Analysis Error:",
      error.message
    );

    return {
      ...baseAnalysis,
      aiEnhanced: false
    };
  }
};

module.exports = analyzeResumeWithAI;