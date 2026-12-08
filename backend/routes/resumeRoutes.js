const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();
const auth = require("../middleware/auth");

const analyzeResume = require("../utils/aiResumeAnalyzer");
const Resume = require("../models/Resume");

// STORAGE
const storage = multer.memoryStorage();

const upload = multer({
  storage,
});

// SKILL DATABASE
const domains = {
  software: {
    skills: {
      "C": ["c"],
      "C++": ["c++"],
      Java: ["java"],
      Python: ["python"],
      JavaScript: ["javascript", "js"],
      TypeScript: ["typescript"],

      React: ["react", "reactjs"],
      Angular: ["angular"],
      Vue: ["vue"],
      HTML: ["html", "html5"],
      CSS: ["css"],
      "Tailwind CSS": ["tailwind css"],

      "Node.js": ["node.js", "nodejs", "node"],
      "Express.js": ["express.js", "express"],
      "REST APIs": ["rest api", "rest apis"],
      JWT: ["jwt"],

      MongoDB: ["mongodb"],
      MySQL: ["mysql"],
      SQL: ["sql"],

      "Machine Learning": ["machine learning"],
      "Deep Learning": ["deep learning"],
      TensorFlow: ["tensorflow"],
      "scikit-learn": ["scikit-learn", "sklearn"],

      DSA: ["data structures and algorithms", "dsa"],
      DBMS: ["dbms", "database management system"],
      OOP: [
        "object oriented programming",
        "object-oriented programming",
        "oop",
      ],
      "Operating Systems": [
        "operating systems",
        "operating system",
        "os",
      ],
      "Computer Networks": [
  "computer networks",
  "computer network",
  "computer networking",
  "networking concepts",
  "network protocols",
  "cn",
],

      AWS: ["aws", "amazon web services"],
      Docker: ["docker"],
      Git: ["git"],
      GitHub: ["github"],
      "VS Code": ["vs code", "visual studio code"],
    },
  },

  mechanical: {
    skills: {
      AutoCAD: ["autocad"],
      SolidWorks: ["solidworks"],
      CATIA: ["catia"],
      ANSYS: ["ansys"],
      Thermodynamics: ["thermodynamics"],
      Manufacturing: ["manufacturing"],
      CNC: ["cnc"],
    },
  },

  civil: {
    skills: {
      "STAAD Pro": ["staad pro"],
      Revit: ["revit"],
      Surveying: ["surveying"],
      Construction: ["construction"],
      AutoCAD: ["autocad"],
    },
  },

  electronics: {
    skills: {
      "Embedded Systems": ["embedded system", "embedded systems"],
      "Communication Systems": ["communication systems"],
      VLSI: ["vlsi"],
      "Verilog HDL": ["verilog", "verilog hdl"],
      SystemVerilog: ["systemverilog"],
      FPGA: ["fpga", "fpga prototyping"],
      RTOS: ["rtos", "qnx rtos"],
      QNX: ["qnx", "qnx momentics"],
      "Embedded C": ["embedded c"],
      Microcontroller: ["microcontroller"],
      ESP32: ["esp32"],
      "Digital Electronics": ["digital electronics"],
      Semiconductor: ["semiconductor"],
      MATLAB: ["matlab"],
      Arduino: ["arduino"],
      IoT: ["iot"],
      "PCB Design": ["pcb design"],
    },
  },

  mba: {
    skills: {
      Marketing: ["marketing"],
      Sales: ["sales"],
      Finance: ["finance"],
      CRM: ["crm"],
      "Business Analysis": ["business analysis"],
      Leadership: ["leadership"],
      Excel: ["excel"],
    },
  },

  healthcare: {
    skills: {
      "Patient Care": ["patient care"],
      "Clinical Research": ["clinical research"],
      "Medical Coding": ["medical coding"],
      "Healthcare Management": ["healthcare management"],
    },
  },
};

// SAFE SKILL MATCHING
// Prevents partial matches such as "java" inside "javascript".
const matchesSkill = (resumeText, keyword) => {
  const normalizedText = resumeText.replace(/\s+/g, " ");
  const normalizedKeyword = keyword.replace(/\s+/g, " ").trim();

  const escapedKeyword = normalizedKeyword.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const regex = new RegExp(
    `(^|[^a-z0-9])${escapedKeyword}(?=$|[^a-z0-9])`,
    "i"
  );

  return regex.test(normalizedText);
};

// ROUTE
router.post(
  "/upload",
  auth,
  upload.single("resume"),
  async (req, res) => {
    try {
      // CHECK FILE
      if (!req.file) {
        return res.status(400).json({
          message: "No file uploaded",
        });
      }

      let text = "";

      const fileName = req.file.originalname.toLowerCase();

      // PDF
      if (fileName.endsWith(".pdf")) {
        const data = await pdf(req.file.buffer);
        text = data.text;
      }

      // DOCX
      else if (fileName.endsWith(".docx")) {
        const data = await mammoth.extractRawText({
          buffer: req.file.buffer,
        });

        text = data.value;
      }

      // TXT
      else if (fileName.endsWith(".txt")) {
        text = req.file.buffer.toString();
      }

      // INVALID FILE
      else {
        return res.status(400).json({
          message: "Only PDF, DOCX, and TXT files are allowed",
        });
      }

      const resumeText = text.toLowerCase();
      console.log(
  "EDUCATION TEXT:",
  text.match(/.{0,50}(educ|academic|college|degree|bachelor|gpa).{0,80}/gi)
);

console.log(
  "CERTIFICATION TEXT:",
  text.match(/.{0,50}(cert|achievement|forage|award).{0,80}/gi)
);
      const networkIndex = resumeText.indexOf("networ");

console.log(
  "NETWORKING EXTRACTED TEXT:",
  networkIndex !== -1
    ? resumeText.slice(Math.max(0, networkIndex - 150), networkIndex + 250)
    : "No networking text found"
);

      // DETECT SKILLS
      const detectedSkills = [];
      const domainScores = {};

      for (const domain in domains) {
        domainScores[domain] = 0;

        const domainSkills = domains[domain].skills;

        for (const skill in domainSkills) {
          const aliases = domainSkills[skill];

          const found = aliases.some((keyword) =>
            matchesSkill(resumeText, keyword.toLowerCase())
          );

          if (found) {
            detectedSkills.push(skill);

            if (domain === "electronics") {
              domainScores[domain] += 3;
            } else {
              domainScores[domain]++;
            }
          }
        }
      }
      console.log("FINAL DETECTED SKILLS:", detectedSkills);

      // DETECT DOMAIN
      let detectedDomain = "general";
      let maxScore = 0;

      for (const domain in domainScores) {
        if (domainScores[domain] > maxScore) {
          maxScore = domainScores[domain];
          detectedDomain = domain;
        }
      }

      // AI ANALYSIS
      const aiResult = await analyzeResume(
        text,
        detectedSkills,
        detectedDomain
      );

      // SAVE RESUME TO MONGODB
      const savedResume = await Resume.create({
        userId: req.user.id,
        fileName: req.file.originalname,
        resumeText: text,
        domain: detectedDomain,
        skills: detectedSkills,
        aiResult,
      });

      // RESPONSE
      return res.json({
        message: "Resume analyzed successfully",
        resumeId: savedResume._id,
        analysis: {
          domain: detectedDomain,
          skills: detectedSkills,
          aiResult,
        },
      });
    } catch (error) {
      console.error("Resume Upload Error:", error);

      return res.status(500).json({
        message: "Resume upload failed",
      });
    }
  }
);

// GET LOGGED-IN USER'S RESUMES
router.get("/my-resumes", auth, async (req, res) => {
  try {
    const resumes = await Resume.find({
      userId: req.user.id,
    })
      .select("-resumeText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Resume history fetched successfully",
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    console.error("Resume History Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch resume history",
    });
  }
});

// GET INDIVIDUAL RESUME
router.get("/:id", auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      message: "Resume fetched successfully",
      resume,
    });
  } catch (error) {
    console.error("Resume Details Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch resume",
    });
  }
});

// DELETE OWN RESUME
router.delete("/:id", auth, async (req, res) => {
  try {
    const deletedResume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deletedResume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      message: "Resume deleted successfully",
      resumeId: deletedResume._id,
    });
  } catch (error) {
    console.error("Resume Delete Error:", error.message);

    return res.status(500).json({
      message: "Unable to delete resume",
    });
  }
});

// UPDATE OWN RESUME DETAILS
router.put("/:id", auth, async (req, res) => {
  try {
    const { fileName, domain } = req.body;

    if (!fileName && !domain) {
      return res.status(400).json({
        message: "Please provide fileName or domain to update",
      });
    }

    const allowedDomains = [
      "software",
      "mechanical",
      "civil",
      "electronics",
      "mba",
      "healthcare",
    ];

    if (domain && !allowedDomains.includes(domain.toLowerCase())) {
      return res.status(400).json({
        message: "Invalid career domain",
      });
    }

    const updates = {};

    if (fileName) {
      updates.fileName = fileName.trim();
    }

    if (domain) {
      updates.domain = domain.toLowerCase();
    }

    const updatedResume = await Resume.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      {
        $set: updates,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedResume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    return res.status(200).json({
      message: "Resume updated successfully",
      resume: updatedResume,
    });
  } catch (error) {
    console.error("Resume Update Error:", error.message);

    return res.status(500).json({
      message: "Unable to update resume",
    });
  }
});

module.exports = router;
