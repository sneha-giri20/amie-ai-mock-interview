const Groq = require('groq-sdk');

// Initialize the Groq API client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Primary model and automatic fallbacks supported on this Groq account
const PRIMARY_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
const FALLBACK_MODELS = ["openai/gpt-oss-20b", "qwen/qwen3.8-27b"];

/**
 * Executes a Groq chat completion with automatic fallback across available models.
 */
async function createChatCompletionWithFallback(params) {
  const modelsToTry = [PRIMARY_MODEL, ...FALLBACK_MODELS.filter(m => m !== PRIMARY_MODEL)];
  let lastError;

  for (const model of modelsToTry) {
    try {
      return await groq.chat.completions.create({
        ...params,
        model,
      });
    } catch (err) {
      console.warn(`Groq model ${model} failed (${err.message}). Trying fallback...`);
      lastError = err;
    }
  }

  throw lastError;
}

const generateInterviewQuestions = async (jobRole, experienceLevel, techStack, jobDescription = '', resumeText = '') => {
  try {
    const stackStr = Array.isArray(techStack) && techStack.length > 0 
      ? techStack.join(', ') 
      : (techStack || 'Relevant technical stack');

    const prompt = `
      You are an expert technical interviewer and hiring manager conducting a technical and behavioral mock interview.
      Generate 5 highly relevant, realistic, and completely unique interview questions for a candidate with the following parameters:
      - Target Job Role: ${jobRole}
      - Experience / Challenge Level: ${experienceLevel}
      - Core Tech Stack: ${stackStr}
      ${resumeText ? `
      CANDIDATE'S RESUME / BACKGROUND:
      """
      ${resumeText.substring(0, 3500)}
      """
      ` : ''}
      ${jobDescription ? `
      TARGET JOB DESCRIPTION (JD):
      """
      ${jobDescription.substring(0, 3500)}
      """
      ` : ''}
      - Randomization Seed: ${Math.random().toString(36).substring(7)}

      MANDATORY 5-QUESTION INTERVIEW STRUCTURE:
      - Question 1 (Candidate Introduction & Background Walkthrough):
        Every real interview begins with an introduction. Formulate a natural, engaging opening question inviting the candidate to introduce themselves, walk through their technical journey and background${resumeText ? ', highlight key projects and experiences from their resume' : ''}, and explain what excites them about this ${jobRole} position.
      
      - Questions 2 to 5 (Technical, Architectural & Behavioral Deep Dives):
        ${resumeText ? `
        CRITICAL RESUME GROUNDING INSTRUCTION:
        Questions 2, 3, 4, and 5 MUST be specifically grounded in the candidate's actual resume projects, technical stack choices, libraries, architecture, and work experiences!
        Formulate questions referencing what they built or claimed on their resume, for example:
        - "Looking at your resume, you built [Project/Feature X] using [Tech Y]. What was the most critical architecture decision you had to make, and what trade-offs were involved?"
        - "You mention experience with [Tool/Database Z] on your resume. How did you handle [real-world scaling/debugging/reliability challenge]?"
        ` : `
        Ask real-world problem scenarios, technical trade-offs, architecture decisions, and behavioral situations relevant to ${jobRole}.
        `}
        ${jobDescription ? `
        Ensure questions evaluate how their background aligns with the specific requirements and responsibilities in the Job Description.
        ` : ''}

      Guidelines:
      1. Do not ask generic textbook definitions. Ask real-world problem scenarios, technical trade-offs, architecture decisions, and behavioral situations.
      2. Keep questions concise, natural, and realistic for a real tech interview.
      3. Mix technical architecture/implementation challenges with practical problem-solving.

      Return the questions STRICTLY in the following JSON format:
      {
        "questions": [
          { "question": "Question text here..." }
        ]
      }
    `;

    const chatCompletion = await createChatCompletionWithFallback({
      messages: [
        {
          role: "system",
          content: "You are an API that only returns valid JSON objects."
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      console.error("Failed to parse JSON from Groq:", content);
      throw e;
    }

    if (Array.isArray(parsed)) return parsed;
    if (parsed.questions && Array.isArray(parsed.questions)) return parsed.questions;
    
    // Fallback: look for any array inside the object
    const firstArray = Object.values(parsed).find(v => Array.isArray(v));
    return firstArray || [];
  } catch (error) {
    console.error('Groq API Error:', error);
    throw new Error('Failed to generate interview questions with AI');
  }
};

const evaluateAnswer = async (jobRole, experienceLevel, question, userAnswer) => {
  try {
    const prompt = `
      You are an expert technical interviewer evaluating a candidate's answer.
      - Job Role: ${jobRole}
      - Experience Level: ${experienceLevel}
      - Question Asked: "${question}"
      - Candidate's Answer: "${userAnswer}"

      Evaluate the candidate's answer. Provide a score from 0 to 100 based on technical accuracy, clarity, and completeness.
      Provide brief, constructive feedback on what they did well and what they missed.
      Also provide 1-3 concise points for their strengths, weaknesses, and suggestions for improvement.

      Return STRICTLY in the following JSON format:
      {
        "score": 85,
        "feedback": "Your detailed critique here...",
        "strengths": ["Clear explanation of concept"],
        "weaknesses": ["Missed edge cases"],
        "suggestions": ["Include examples in future answers"]
      }
    `;

    const chatCompletion = await createChatCompletionWithFallback({
      messages: [
        {
          role: "system",
          content: "You are an API that only returns valid JSON objects."
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    return JSON.parse(content);
  } catch (error) {
    console.error('Groq API Evaluation Error:', error);
    throw new Error('Failed to evaluate answer with AI');
  }
};

const evaluateSpokenAnswer = async (jobRole, experienceLevel, question, transcript) => {
  try {
    const prompt = `
      You are an expert technical interviewer evaluating a candidate's spoken answer to an interview question.
      The answer was transcribed via Speech-to-Text, so it may contain filler words or slight misinterpretations. Look past minor transcription errors to evaluate the core content.

      - Job Role: ${jobRole}
      - Experience Level: ${experienceLevel}
      - Question Asked: "${question}"
      - Candidate's Spoken Transcript: "${transcript}"

      Evaluate the candidate's spoken answer. Provide the following scores (0 to 100):
      - technicalScore: Accuracy, completeness, and depth of technical knowledge.
      - communicationScore: Structure, flow, and effectiveness of conveying the point.
      - clarityScore: Conciseness, directness, and lack of rambling (heavily penalize excessive filler words like 'um', 'uh', 'like').
      - confidenceScore: Perceived authority and decisiveness in the language used (penalize hesitation and filler words).
      - overallScore: A weighted average or holistic grade.

      Also provide brief, constructive feedback on what they did well and what they missed, focusing on both technical content and communication style.
      Also provide 1-3 concise points for their strengths, weaknesses, and suggestions for improvement.

      Return STRICTLY in the following JSON format:
      {
        "technicalScore": 85,
        "communicationScore": 82,
        "clarityScore": 90,
        "confidenceScore": 78,
        "overallScore": 84,
        "feedback": "Your detailed critique here...",
        "strengths": ["Confident tone"],
        "weaknesses": ["Filler words used"],
        "suggestions": ["Pause instead of saying um"]
      }
    `;

    const chatCompletion = await createChatCompletionWithFallback({
      messages: [
        {
          role: "system",
          content: "You are an API that only returns valid JSON objects."
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    return JSON.parse(content);
  } catch (error) {
    console.error('Groq API Spoken Evaluation Error:', error);
    throw new Error('Failed to evaluate spoken answer with AI');
  }
};

/**
 * Cleans and normalizes raw text extracted from PDF streams.
 * Eliminates PDF font ligature misdecodings, stray symbol artifacts, and weird whitespace.
 */
function sanitizeResumeText(rawText) {
  if (!rawText) return '';
  return rawText
    // Common font ligatures that misdecode into symbols
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl')
    .replace(/\uFB05/g, 'ft')
    .replace(/\uFB06/g, 'st')
    // Smart quotes & dashes
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    // Bullets & list markers -> standard clean dash
    .replace(/[\u2022\u25CF\u25A0\u25AA\u25BA\u25E6\u2219\u2023\u2043]/g, '\n- ')
    // Non-breaking spaces and irregular Unicode whitespace
    .replace(/[\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, ' ')
    // Remove isolated stray garbage characters common in misdecoded PDF glyphs (like standalone ƒ, ï, etc.)
    .replace(/\s[ƒï§¶†‡•]\s/g, ' ')
    // Collapse excess spaces and blank lines
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

const analyzeResume = async (resumeText) => {
  try {
    const cleanedText = sanitizeResumeText(resumeText);

    const prompt = `
      You are an elite technical recruiter and ATS (Applicant Tracking System) specialist evaluating a software engineer / tech candidate's resume.
      Analyze the candidate's resume text provided below.

      NEGATIVE CONSTRAINTS (WHAT NOT TO DO):
      - Do NOT ask for or suggest adding a "Professional Summary" or "Objective". In technical 1-page resumes, prioritizing skills and projects over generic summary statements is best practice.
      - Do NOT flag dates overlapping between college/education and internships or training. Internships happening during graduation years is standard and normal across the tech industry.
      - Do NOT mention stray characters, symbols, encoding glyphs, or bullet formatting. The text is extracted via a PDF parser, so stray characters are parser noise rather than candidate errors.

      CORE EVALUATION CRITERIA:
      1. Impact & Metrics: Does the candidate quantify their achievements using strong action verbs and metrics (e.g. % performance increase, bugs resolved, user scale)?
      2. Technical Depth: Are frameworks, architectural patterns (e.g. MVVM, MVC, REST), and data stores clearly articulated in experiences and projects?
      3. Project Rigor: Do project descriptions explain the problem solved, tech stack utilized, and engineering challenges overcome?
      4. CS Fundamentals & Skills: Coverage of foundational concepts (DSA, OOP, DBMS) and modern tooling (Git, CI/CD, cloud, databases).

      Resume Text:
      """
      ${cleanedText}
      """

      Tasks:
      1. Extract candidate's core technical skills, languages, frameworks, tools, and CS fundamentals (max 15 skills).
      2. Provide an honest, constructive ATS score from 0 to 100 based on technical depth, impact, and clarity.
      3. Provide a list of 4-6 specific, actionable, constructive feedback points. For each point:
         - "category": Short category (e.g. "Impact", "Technical Depth", "Projects", "Keywords", "Architecture").
         - "comment": Constructive explanation praising a specific strength or giving practical advice on how to improve.
         - "status": Either "success" (for genuine strengths), "warning" (for actionable improvements), or "danger" (for major technical/clarity gaps).

      Return STRICTLY in the following JSON format without markdown code blocks:
      {
        "score": 84,
        "skills": ["C++", "Swift", "SQL", "MongoDB", "UIKit"],
        "feedback": [
          {
            "category": "Impact",
            "comment": "Strong project breakdown with clear architectural roles. Adding quantifiable metrics (e.g., latency reduction or user adoption) would elevate them further.",
            "status": "warning"
          }
        ]
      }
    `;

    const chatCompletion = await createChatCompletionWithFallback({
      messages: [
        {
          role: "system",
          content: "You are an API that only returns valid JSON objects."
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    const result = JSON.parse(content);

    // Programmatically guarantee unwanted feedback items are purged
    if (result.feedback && Array.isArray(result.feedback)) {
      result.feedback = result.feedback.filter(fb => {
        const text = `${fb.category || ''} ${fb.comment || ''}`.toLowerCase();
        if (text.includes('summary') || text.includes('objective')) return false;
        if (text.includes('overlap') || text.includes('internship timeline') || text.includes('training timeline')) return false;
        if (text.includes('symbol') || text.includes('stray character') || text.includes('glyph') || text.includes('formatting')) return false;
        return true;
      });
    }

    return result;
  } catch (error) {
    console.error('Groq Resume Analysis Error:', error);
    throw new Error('Failed to analyze resume with AI');
  }
};

module.exports = {
  generateInterviewQuestions,
  evaluateAnswer,
  evaluateSpokenAnswer,
  analyzeResume,
};
