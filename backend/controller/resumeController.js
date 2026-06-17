import { Mistral } from "@mistralai/mistralai";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import "dotenv/config";

import Resume from "../models/resumemodel.js";

const client = process.env.API_KEY
  ? new Mistral({
      apiKey: process.env.API_KEY,
    })
  : null;

const supportedMimeTypes = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
]);

const defaultAnalysis = {
  atsScore: 0,
  summary: "",
  strengths: [],
  missingKeywords: [],
  errors: [],
  improvements: [],
};

const extractTextFromAiContent = (content) => {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => item?.text || item?.content || "")
      .join("");
  }

  return content?.text || content?.content || "";
};

const parseJsonLoose = (rawValue) => {
  if (!rawValue) return null;

  const trimmed = rawValue.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonCandidate = fencedMatch?.[1] || trimmed;
  const objectMatch = jsonCandidate.match(/\{[\s\S]*\}/);
  const payload = objectMatch ? objectMatch[0] : jsonCandidate;

  return JSON.parse(payload);
};

const getResumeText = async (file) => {
  if (!supportedMimeTypes.has(file.mimetype)) {
    throw new Error("Only PDF, DOC, and DOCX files are supported");
  }

  if (file.mimetype === "application/pdf") {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const pdfData = await parser.getText();
      return pdfData.text || "";
    } finally {
      await parser.destroy();
    }
  }

  const docxData = await mammoth.extractRawText({
    buffer: file.buffer,
  });

  return docxData.value || "";
};

const keywordBuckets = [
  ["javascript", "typescript", "react", "node", "express", "mongodb"],
  ["communication", "leadership", "collaboration", "problem solving", "ownership"],
  ["aws", "docker", "kubernetes", "ci/cd", "rest api", "graphql"],
  ["sql", "python", "java", "testing", "agile", "product"],
];

const buildFallbackAnalysis = (resumeText) => {
  const lowerText = resumeText.toLowerCase();
  const missingKeywords = [];
  const strengths = [];
  const improvements = [];
  const errors = [];

  const sectionChecks = [
    { label: "Summary", keywords: ["summary", "profile", "about me"] },
    { label: "Experience", keywords: ["experience", "employment", "work history"] },
    { label: "Education", keywords: ["education", "academic"] },
    { label: "Skills", keywords: ["skills", "technologies", "tools"] },
  ];

  sectionChecks.forEach((section) => {
    const found = section.keywords.some((keyword) => lowerText.includes(keyword));
    if (found) {
      strengths.push(`${section.label} section is present`);
    } else {
      errors.push({
        category: section.label,
        message: `Add a clear ${section.label.toLowerCase()} section so ATS systems can map your experience correctly.`,
      });
      improvements.push({
        section: section.label,
        action: `Add a dedicated ${section.label.toLowerCase()} section with concise, scannable content.`,
      });
    }
  });

  keywordBuckets.flat().forEach((keyword) => {
    if (!lowerText.includes(keyword)) {
      missingKeywords.push(keyword);
    }
  });

  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
  let score = 35;
  score += Math.min(20, Math.floor(wordCount / 75));
  score += Math.min(15, strengths.length * 4);
  score -= Math.min(15, errors.length * 3);
  score = Math.max(10, Math.min(95, score));

  if (wordCount < 180) {
    errors.push({
      category: "Length",
      message: "The resume appears short. Add more measurable experience and achievements.",
    });
    improvements.push({
      section: "Length",
      action: "Expand each job role with impact-driven bullets and quantified outcomes.",
    });
  }

  if (!resumeText.includes("%") && !/\b\d+\b/.test(resumeText)) {
    improvements.push({
      section: "Metrics",
      action: "Include numbers, percentages, or performance improvements to strengthen impact.",
    });
  }

  return {
    ...defaultAnalysis,
    atsScore: score,
    summary:
      "Fallback ATS analysis generated locally because the AI service is unavailable. The resume structure was inspected for common ATS signals and section coverage.",
    strengths,
    missingKeywords: missingKeywords.slice(0, 12),
    errors,
    improvements,
  };
};

const normalizeAnalysis = (analysis) => {
  const normalized = {
    ...defaultAnalysis,
    ...analysis,
  };

  normalized.atsScore = Number.isFinite(Number(normalized.atsScore))
    ? Math.max(0, Math.min(100, Number(normalized.atsScore)))
    : 0;
  normalized.strengths = Array.isArray(normalized.strengths) ? normalized.strengths : [];
  normalized.missingKeywords = Array.isArray(normalized.missingKeywords) ? normalized.missingKeywords : [];
  normalized.errors = Array.isArray(normalized.errors) ? normalized.errors : [];
  normalized.improvements = Array.isArray(normalized.improvements) ? normalized.improvements : [];

  return normalized;
};

const deriveSectionFeedback = (analysis) => {
  const nextAnalysis = {
    ...analysis,
    errors: [...analysis.errors],
    improvements: [...analysis.improvements],
  };

  if (nextAnalysis.errors.length === 0 && nextAnalysis.missingKeywords.length > 0) {
    nextAnalysis.errors = nextAnalysis.missingKeywords.slice(0, 5).map((keyword) => ({
      category: "Missing Keyword",
      message: `Add "${keyword}" to improve ATS matching for relevant job descriptions.`,
    }));
  }

  if (nextAnalysis.improvements.length === 0 && nextAnalysis.missingKeywords.length > 0) {
    nextAnalysis.improvements = nextAnalysis.missingKeywords.slice(0, 5).map((keyword) => ({
      section: "Keywords",
      action: `Include "${keyword}" naturally in your summary, skills, or experience bullets.`,
    }));
  }

  if (nextAnalysis.improvements.length === 0 && nextAnalysis.strengths.length > 0) {
    nextAnalysis.improvements = nextAnalysis.strengths.slice(0, 3).map((strength) => ({
      section: "Strength",
      action: `Keep emphasizing: ${strength}.`,
    }));
  }

  return nextAnalysis;
};

export const generateResume = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Resume file is required",
      });
    }

    const resumeText = await getResumeText(req.file);

    if (!resumeText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Could not read text from the uploaded resume",
      });
    }

    if (!client) {
      return res.status(200).json({
        success: true,
        ...deriveSectionFeedback(buildFallbackAnalysis(resumeText)),
      });
    }

    const prompt = `
You are an expert ATS Resume Analyzer.

Analyze the resume and return ONLY valid JSON using this structure:

{
  "atsScore": 0,
  "summary": "",
  "strengths": [],
  "missingKeywords": [],
  "errors": [
    {
      "category": "",
      "message": ""
    }
  ],
  "improvements": [
    {
      "section": "",
      "action": ""
    }
  ]
}

Rules:
- Keep the response valid JSON only.
- Return concise, actionable feedback.
- atsScore must be a number from 0 to 100.

Resume:
${resumeText}
`;

    const response = await client.chat.complete({
      model: "mistral-large-latest",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
    });

    const content = response.choices?.[0]?.message?.content;
    const aiResponse = extractTextFromAiContent(content);

    let analysis;

    try {
      analysis = normalizeAnalysis(parseJsonLoose(aiResponse));
    } catch (parseError) {
      analysis = buildFallbackAnalysis(resumeText);
    }

    analysis = deriveSectionFeedback(analysis);

    return res.status(200).json({
      success: true,
      ...analysis,
    });
  } catch (error) {
    console.error("Resume Analysis Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to analyze resume",
    });
  }
};

export const getMyResume = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const resume = await Resume.findOne({ user: userId });

    return res.status(200).json({
      success: true,
      resume,
    });



  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load resume",
    });
  }
};

export const saveResume = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const payload = req.body || {};

    const resumeData = {
      user: userId,
      title: payload.title || "My Resume",
      personalInfo: {
        name: payload.personalInfo?.name || "",
        email: payload.personalInfo?.email || "",
        phone: payload.personalInfo?.phone || "",
        address: payload.personalInfo?.address || "",
        linkedin: payload.personalInfo?.linkedin || "",
        github: payload.personalInfo?.github || "",
      },
      summary: payload.summary || "",
      experience: Array.isArray(payload.experience) ? payload.experience : [],
      education: Array.isArray(payload.education) ? payload.education : [],
      skills: Array.isArray(payload.skills) ? payload.skills : [],
    };

    const resume = await Resume.findOneAndUpdate(
      { user: userId },
      { $set: resumeData },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save resume",
    });
  }
};

export const deleteMyResume = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    await Resume.deleteOne({ user: userId });

    return res.status(200).json({
      success: true,
      message: "Resume deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete resume",
    });
  }
};
