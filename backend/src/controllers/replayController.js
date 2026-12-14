const Interview = require('../models/Interview');
const Session = require('../models/Session');
const InterviewBehavior = require('../models/InterviewBehavior');

const getHistory = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ 
      userId: req.user._id,
      $or: [{ status: 'completed' }, { overallScore: { $gt: 0 } }]
    }).sort({ createdAt: -1 }).lean();

    const enhancedInterviews = await Promise.all(
      interviews.map(async (interview) => {
        const behavior = await InterviewBehavior.findOne({ interviewId: interview._id }).lean();
        
        let behaviorMetrics = null;
        if (behavior) {
          behaviorMetrics = {
            eyeContact: behavior.eyeContactScore || behavior.screenFocusPercentage || 0,
            smileCount: behavior.smileFrequency || 0,
            smileScore: behavior.smileScore || 0,
            confidence: behavior.confidenceScore || 0,
            bodyLanguage: behavior.bodyLanguageScore || 0,
          };
        }

        return {
          ...interview,
          behavior: behaviorMetrics
        };
      })
    );

    res.json(enhancedInterviews);
  } catch (error) {
    next(error);
  }
};

const getReplayTimeline = async (req, res, next) => {
  try {
    const interviewId = req.params.id;

    const interview = await Interview.findById(interviewId);
    if (!interview || interview.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Interview not found or unauthorized');
    }

    const sessions = await Session.find({ interviewId }).sort({ timestamp: 1 });
    const behavior = await InterviewBehavior.findOne({ interviewId });

    res.json({
      interview,
      sessions,
      behavior
    });
  } catch (error) {
    next(error);
  }
};

const getReplaySummary = async (req, res, next) => {
  try {
    const interviewId = req.params.id;

    const interview = await Interview.findById(interviewId);
    if (!interview || interview.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Interview not found or unauthorized');
    }

    const sessions = await Session.find({ interviewId });

    const totalSpeakingTime = sessions.reduce((acc, s) => acc + (s.speakingTime || 0), 0);
    const totalFillerWords = sessions.reduce((acc, s) => acc + (s.fillerWordCount || 0), 0);
    const averageAnswerLength = totalSpeakingTime / (sessions.length || 1);

    let allSuggestions = [];
    sessions.forEach(s => {
      if (s.suggestions && s.suggestions.length > 0) {
        allSuggestions.push(...s.suggestions);
      }
    });

    const topImprovementSuggestion = allSuggestions.length > 0 
      ? allSuggestions[0] 
      : "Provide more structured answers.";

    res.json({
      overallScore: interview.overallScore,
      strongestArea: interview.strongestArea,
      weakestArea: interview.weakestArea,
      totalQuestions: interview.totalQuestions,
      averageAnswerLength: Math.round(averageAnswerLength),
      topImprovementSuggestion,
      totalSpeakingTime,
      totalFillerWords,
    });
  } catch (error) {
    next(error);
  }
};

const updateSessionNote = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { note } = req.body;

    const session = await Session.findById(sessionId).populate('interviewId');
    if (!session || session.interviewId.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Session not found or unauthorized');
    }

    session.userNotes = note;
    await session.save();

    res.json({ message: 'Note saved successfully', session });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHistory,
  getReplayTimeline,
  getReplaySummary,
  updateSessionNote
};
