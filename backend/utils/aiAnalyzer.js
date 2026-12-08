const analyzeResume = (skills, domain, resumeText = "") => {
  let role = "General Professional";

  const strengths = [];
  const weaknesses = [];
  const improvements = [];

  const text = resumeText.toLowerCase();

  const normalizedSkills = skills.map((skill) =>
    skill.toLowerCase().trim()
  );

  const hasSkill = (skill) =>
    normalizedSkills.includes(skill.toLowerCase());

  // ROLE IDENTIFICATION

  if (domain === "software") {
    if (hasSkill("React") && hasSkill("Node.js")) {
      role = "Full Stack Developer";
    } else if (hasSkill("React")) {
      role = "Frontend Developer";
    } else if (hasSkill("Machine Learning")) {
      role = "AI/ML Engineer";
    } else {
      role = "Software Developer";
    }

    if (hasSkill("React")) strengths.push("Frontend development experience");
    if (hasSkill("Node.js")) strengths.push("Backend development experience");
    if (hasSkill("SQL") || hasSkill("MySQL")) strengths.push("Database knowledge");
    if (hasSkill("Git")) strengths.push("Version control knowledge");
    if (hasSkill("DSA")) strengths.push("Data structures and algorithms knowledge");

    if (!hasSkill("Docker")) improvements.push("Consider learning Docker");
    if (!hasSkill("AWS")) improvements.push("Explore cloud deployment with AWS");

    if (!hasSkill("MongoDB") && !hasSkill("MySQL")) {
      weaknesses.push("No database technology detected");
    }
  } else if (domain === "electronics") {
    role = hasSkill("VLSI") || hasSkill("Verilog HDL")
      ? "VLSI Engineer"
      : hasSkill("Embedded Systems")
      ? "Embedded Systems Engineer"
      : hasSkill("IoT")
      ? "IoT Engineer"
      : "Electronics Engineer";

    strengths.push("Electronics domain skills detected");
    improvements.push("Explore advanced FPGA and semiconductor design");
  } else if (domain === "mechanical") {
    role = "Mechanical Design Engineer";
    strengths.push("Mechanical engineering skills detected");
    improvements.push("Explore ANSYS and CAD optimization");
  } else if (domain === "civil") {
    role = "Civil Engineer";
    strengths.push("Civil engineering skills detected");
    improvements.push("Explore STAAD Pro and project planning");
  } else if (domain === "mba") {
    role = "Business Analyst";
    strengths.push("Business and management skills detected");
    improvements.push("Explore Power BI and advanced Excel");
  } else if (domain === "healthcare") {
    role = "Healthcare Professional";
    strengths.push("Healthcare domain skills detected");
    improvements.push("Explore clinical systems and medical analytics");
  }

  // 1. TECHNICAL SKILL COVERAGE — 25 POINTS

  const skillScore = Math.min(
    25,
    Math.round((new Set(normalizedSkills).size / 12) * 25)
  );

  // 2. SKILL CATEGORY DIVERSITY — 20 POINTS

  const categories = {
  programming: ["C", "C++", "Java", "Python", "JavaScript"],
  frontend: ["React", "HTML", "CSS", "Angular", "Vue"],
  backend: ["Node.js", "Express.js", "Django", "Spring Boot"],
  database: ["SQL", "MySQL", "MongoDB", "PostgreSQL"],
  aiMl: ["Machine Learning", "Deep Learning", "TensorFlow", "scikit-learn"],
  security: ["JWT", "OAuth", "Authentication"],
  tools: ["Git", "GitHub", "Docker", "AWS"],
  coreCS: [
    "DSA",
    "DBMS",
    "OOP",
    "Operating Systems",
    "Computer Networks",
  ],
};

  const categoryCoverage = Object.values(categories).filter((category) =>
    category.some(hasSkill)
  ).length;

  const categoryScore = Math.round(
    (categoryCoverage / Object.keys(categories).length) * 20
  );

  // 3. RESUME SECTION COMPLETENESS — 25 POINTS

  const sections = [
  // Education
  /\b(education|academic background|qualifications|bachelor|diploma|cgpa|gpa|engineering college)\b/i,

  // Experience
  /\b(experience|internship|employment)\b/i,

  // Projects
  /\b(projects|personal projects|academic projects)\b/i,

  // Skills
  /\b(skills|technical skills|technologies)\b/i,

  // Certifications and achievements
  /\b(certifications?|certificates?|achievements?|virtual internship|virtual experience|forage|deloitte|amazon web services)\b/i,
];

  const sectionsFound = sections.filter((pattern) =>
    pattern.test(resumeText)
  ).length;

  console.log(
  "RESUME SECTION CHECK:",
  sections.map((pattern, index) => ({
    section: index + 1,
    detected: pattern.test(resumeText),
  }))
);

  const structureScore = Math.round(
    (sectionsFound / sections.length) * 25
  );

  // 4. PROJECT AND ACHIEVEMENT EVIDENCE — 20 POINTS

  const hasProjectSection =
    /\b(projects|personal projects|academic projects)\b/i.test(resumeText);

  const hasProjectDescription =
    /\b(developed|built|engineered|implemented|designed|created)\b/i.test(resumeText);

  const hasTechnicalEvidence =
    /\b(using|integrated|deployed|implemented|utilized)\b/i.test(resumeText);

  const hasMetrics =
  /\b\d+(\.\d+)?\s*(%|percent|ms|milliseconds|seconds|minutes|users|records|accuracy|lpa|datasets|samples|downloads)\b/i.test(resumeText) ||
  /\b(accuracy|precision|recall|f1[- ]score)\s*(of|:)?\s*\d+(\.\d+)?\s*%/i.test(resumeText);
  
  console.log("PROJECT SCORE DIAGNOSTICS:", {
  hasProjectSection,
  hasProjectDescription,
  hasTechnicalEvidence,
  hasMetrics,
  metricMatches: resumeText.match(
    /\b\d+(\.\d+)?\s*(%|percent|ms|milliseconds|seconds|minutes|users|records|accuracy|lpa|datasets|samples|downloads)\b/gi
  ),
});

  const projectScore =
    (hasProjectSection ? 8 : 0) +
    (hasProjectDescription ? 4 : 0) +
    (hasTechnicalEvidence ? 4 : 0) +
    (hasMetrics ? 4 : 0);

  // 5. RESUME CONTENT QUALITY — 10 POINTS

  let contentScore = 0;

  if (resumeText.length >= 1000) contentScore += 3;
  if (resumeText.length >= 2000) contentScore += 2;

  const bulletCount = (resumeText.match(/[•●▪]/g) || []).length;

  if (bulletCount >= 3) contentScore += 2;

  const actionVerbs =
    /\b(developed|built|designed|implemented|managed|optimized|improved|engineered|created|automated)\b/gi;

  const actionVerbCount = (resumeText.match(actionVerbs) || []).length;

  if (actionVerbCount >= 3) contentScore += 3;

  // FINAL SCORE

  const score = Math.min(
    100,
    Math.max(
      0,
      skillScore +
      categoryScore +
      structureScore +
      projectScore +
      contentScore
    )
  );

  // IMPROVEMENT SUGGESTIONS

  if (sectionsFound < 5) {
    weaknesses.push("Some important resume sections may be missing.");
    improvements.push("Add or improve missing resume sections.");
  }

  if (!hasProjectSection) {
    weaknesses.push("No clearly identifiable projects section.");
    improvements.push("Add a dedicated projects section with technical details.");
  }

  if (!hasMetrics) {
    weaknesses.push("Limited measurable project outcomes detected.");
    improvements.push("Include genuine project metrics and measurable results.");
  }

  if (actionVerbCount < 3) {
    improvements.push("Use clear action verbs to describe your contributions.");
  }

  if (normalizedSkills.length < 5) {
    weaknesses.push("Limited number of detected skills.");
  }

  return {
    role,
    score,
    strengths,
    weaknesses,
    improvements,

    scoreBreakdown: {
      skillScore,
      categoryScore,
      structureScore,
      projectScore,
      contentScore,
    },
  };
};

module.exports = analyzeResume;