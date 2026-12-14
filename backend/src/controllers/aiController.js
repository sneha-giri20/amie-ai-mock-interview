const { generateInterviewQuestions } = require('../services/aiService');
const Interview = require('../models/Interview');
const User = require('../models/User');
const { extractPdfText, isPdfFile, sanitizeExtractedText } = require('../utils/pdfExtractor');

const generateQuestionsAndCreateInterview = async (req, res, next) => {
  try {
    const { jobRole, experienceLevel, techStack, jobDescription, resumeText, resumeFileName } = req.body;

    const stack = Array.isArray(techStack) && techStack.length > 0 
      ? techStack 
      : (jobRole ? [jobRole] : ['General Software Engineering']);

    let effectiveResumeText = resumeText || '';
    let effectiveResumeFileName = resumeFileName || '';

    if (!effectiveResumeText && req.user?._id) {
      const user = await User.findById(req.user._id);
      if (user && user.resumeText) {
        effectiveResumeText = user.resumeText;
        effectiveResumeFileName = user.resumeFileName || 'Profile Resume';
      }
    }

    const aiResponse = await generateInterviewQuestions(
      jobRole, 
      experienceLevel, 
      stack, 
      jobDescription || '',
      effectiveResumeText
    );
    
    const stringQuestions = aiResponse.map(q => q.question || q);

    const interview = await Interview.create({
      userId: req.user._id,
      jobRole,
      experienceLevel,
      techStack: stack,
      jobDescription: jobDescription || '',
      resumeText: effectiveResumeText,
      resumeFileName: effectiveResumeFileName,
      questions: stringQuestions,
    });

    res.status(201).json({
      interviewId: interview._id,
      jobRole: interview.jobRole,
      experienceLevel: interview.experienceLevel,
      techStack: interview.techStack,
      jobDescription: interview.jobDescription,
      resumeFileName: interview.resumeFileName,
      hasResumeGrounding: Boolean(effectiveResumeText),
      questions: aiResponse
    });
  } catch (error) {
    next(error);
  }
};

const parseJobDescription = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded. Please upload a PDF or text file.' });
    }

    let text = '';
    if (isPdfFile(req.file)) {
      text = await extractPdfText(req.file.buffer);
    } else {
      text = sanitizeExtractedText(req.file.buffer.toString('utf-8'));
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        message: 'Could not extract readable text from the file. If this is a scanned image or photo, please paste the text directly.'
      });
    }

    res.json({
      text: text.trim(),
      fileName: req.file.originalname,
      characterCount: text.trim().length,
    });
  } catch (error) {
    console.error('Error in parseJobDescription:', error);
    res.status(500).json({ message: 'Failed to parse file. Please paste the text directly.' });
  }
};

module.exports = {
  generateQuestionsAndCreateInterview,
  parseJobDescription,
};
