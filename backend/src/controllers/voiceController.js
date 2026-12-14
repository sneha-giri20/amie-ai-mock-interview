const Session = require('../models/Session');
const Interview = require('../models/Interview');
const { transcribeAudio } = require('../services/transcriptionService');
const { analyzeSpeech } = require('../services/voiceAnalyticsService');
const { evaluateSpokenAnswer } = require('../services/aiService');

const transcribe = async (req, res, next) => {
  try {
    const hasAudio = req.file && req.file.buffer && req.file.buffer.length > 0;
    const clientFallback = req.body && req.body.clientTranscript ? req.body.clientTranscript.trim() : '';

    if (!hasAudio && !clientFallback) {
      return res.status(400).json({ message: 'Audio file or transcript is required' });
    }

    let transcript = '';

    if (hasAudio) {
      try {
        transcript = await transcribeAudio(
          req.file.buffer,
          req.file.originalname || 'answer.webm',
          req.file.mimetype || 'audio/webm'
        );
      } catch (whisperError) {
        console.warn('Groq Whisper audio transcription failed, falling back to client transcript:', whisperError.message);
      }
    }

    if ((!transcript || transcript.trim().length === 0) && clientFallback) {
      transcript = clientFallback;
    }

    if (!transcript || transcript.trim().length === 0) {
      return res.status(400).json({
        message: 'No speech was detected in the audio recording. Please speak clearly or use text mode.'
      });
    }

    res.status(200).json({ transcript: transcript.trim() });
  } catch (error) {
    console.error('Transcription error:', error);
    next(error);
  }
};

const evaluateVoiceAnswer = async (req, res, next) => {
  try {
    const { interviewId, question, transcript, durationSeconds } = req.body;

    const interview = await Interview.findById(interviewId);
    if (!interview || interview.userId.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error('Interview not found or unauthorized');
    }

    const analytics = analyzeSpeech(transcript, durationSeconds || 60);

    const evaluation = await evaluateSpokenAnswer(
      interview.jobRole,
      interview.experienceLevel,
      question,
      transcript
    );

    const session = await Session.create({
      interviewId,
      question,
      userAnswer: transcript,
      transcript,
      feedback: evaluation.feedback,
      score: evaluation.overallScore,
      technicalScore: evaluation.technicalScore,
      communicationScore: evaluation.communicationScore,
      clarityScore: evaluation.clarityScore,
      confidenceScore: evaluation.confidenceScore,
      strengths: evaluation.strengths || [],
      weaknesses: evaluation.weaknesses || [],
      suggestions: evaluation.suggestions || [],
      fillerWordCount: analytics.fillerWordCount,
      speakingTime: durationSeconds,
      wordsPerMinute: analytics.wordsPerMinute,
    });

    res.status(201).json({
      session,
      detectedWords: analytics.detectedWords,
      averageSentenceLength: analytics.averageSentenceLength
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  transcribe,
  evaluateVoiceAnswer,
};
