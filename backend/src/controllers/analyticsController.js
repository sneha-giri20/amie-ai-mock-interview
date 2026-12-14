const Interview = require('../models/Interview');
const Session = require('../models/Session');
const Resume = require('../models/Resume');
const InterviewBehavior = require('../models/InterviewBehavior');

const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const interviews = await Interview.find({ userId }).sort({ createdAt: -1 });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevYear = prevMonthDate.getFullYear();
    const prevMonth = prevMonthDate.getMonth();

    const history = [];
    let totalSessions = 0;

    let thisMonthInterviewsCount = 0;
    let thisMonthSessionsCount = 0;
    let thisMonthScoreSum = 0;
    let thisMonthScoredCount = 0;
    let thisMonthPracticeSeconds = 0;

    let prevMonthInterviewsCount = 0;
    let prevMonthScoreSum = 0;
    let prevMonthScoredCount = 0;
    let prevMonthPracticeSeconds = 0;

    let allTimePracticeSeconds = 0;

    for (const interview of interviews) {
      const sessions = await Session.find({ interviewId: interview._id });
      
      let interviewAvg = 0;
      if (sessions.length > 0) {
        const totalScore = sessions.reduce((sum, session) => sum + (session.score || 0), 0);
        interviewAvg = Math.round(totalScore / sessions.length);
      }
      
      if (interviewAvg === 0 && interview.overallScore > 0) {
        interviewAvg = interview.overallScore;
      }

      const sessionCount = sessions.length > 0 
        ? sessions.length 
        : (interview.totalQuestions > 0 ? interview.totalQuestions : (interview.questions ? interview.questions.length : 1));
      
      totalSessions += sessionCount;

      let actualDurationSeconds = Number(interview.duration || 0);
      if (actualDurationSeconds === 0 && sessions.length > 0) {
        actualDurationSeconds = sessions.reduce((acc, s) => acc + (s.speakingTime || 0), 0);
      }

      allTimePracticeSeconds += actualDurationSeconds;

      const interviewDate = interview.createdAt ? new Date(interview.createdAt) : new Date();
      const isThisMonth = interviewDate.getFullYear() === currentYear && interviewDate.getMonth() === currentMonth;
      const isPrevMonth = interviewDate.getFullYear() === prevYear && interviewDate.getMonth() === prevMonth;

      if (isThisMonth) {
        thisMonthInterviewsCount++;
        thisMonthSessionsCount += sessionCount;
        thisMonthPracticeSeconds += actualDurationSeconds;
        if (interviewAvg > 0) {
          thisMonthScoreSum += interviewAvg;
          thisMonthScoredCount++;
        }
      } else if (isPrevMonth) {
        prevMonthInterviewsCount++;
        prevMonthPracticeSeconds += actualDurationSeconds;
        if (interviewAvg > 0) {
          prevMonthScoreSum += interviewAvg;
          prevMonthScoredCount++;
        }
      }

      const dateStr = interviewDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const behaviorDoc = await InterviewBehavior.findOne({ interviewId: interview._id }).lean();
      let behavior = null;
      if (behaviorDoc) {
        behavior = {
          eyeContact: behaviorDoc.eyeContactScore || behaviorDoc.screenFocusPercentage || 0,
          confidence: behaviorDoc.confidenceScore || 0,
          bodyLanguage: behaviorDoc.bodyLanguageScore || 0,
        };
      }

      const durMins = Math.floor(actualDurationSeconds / 60);
      const durSecs = actualDurationSeconds % 60;
      const formattedDuration = actualDurationSeconds > 0
        ? (durMins > 0 ? `${durMins}m ${durSecs > 0 ? `${durSecs}s` : ''}`.trim() : `${durSecs}s`)
        : '0m';

      history.push({
        id: interview._id,
        date: dateStr,
        createdAt: interviewDate,
        role: interview.jobRole || 'Software Engineer',
        type: (interview.techStack && interview.techStack.length > 0) ? interview.techStack[0] : 'Technical',
        score: interviewAvg,
        duration: formattedDuration,
        rawDurationSeconds: actualDurationSeconds,
        sessionsCount: sessionCount,
        behavior
      });
    }

    const scoredHistory = history
      .filter(item => item.score > 0)
      .slice(0, 12)
      .reverse();

    const performanceData = {
      labels: [],
      scores: [],
      sessions: []
    };

    const dateOccurrences = {};
    for (const item of scoredHistory) {
      const shortDate = item.date.replace(/, \d{4}$/, '');
      dateOccurrences[shortDate] = (dateOccurrences[shortDate] || 0) + 1;
      
      const label = dateOccurrences[shortDate] > 1 
        ? `${shortDate} (#${dateOccurrences[shortDate]})` 
        : shortDate;

      performanceData.labels.push(label);
      performanceData.scores.push(item.score);
      performanceData.sessions.push({
        id: item.id,
        role: item.role,
        score: item.score,
        date: label
      });
    }

    const allTimeScored = history.filter(h => h.score > 0);
    const allTimeAvgScore = allTimeScored.length > 0
      ? Math.round(allTimeScored.reduce((sum, h) => sum + h.score, 0) / allTimeScored.length)
      : (history.length > 0 ? history[0].score : 0);

    const currentMonthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const shortMonthLabel = now.toLocaleDateString('en-US', { month: 'short' });

    const effectiveMonthScore = thisMonthScoredCount > 0 
      ? Math.round(thisMonthScoreSum / thisMonthScoredCount)
      : allTimeAvgScore;

    const effectiveInterviewsCount = thisMonthInterviewsCount > 0 
      ? thisMonthInterviewsCount 
      : history.length;

    const effectiveSessionsCount = thisMonthSessionsCount > 0 
      ? thisMonthSessionsCount 
      : totalSessions;

    const effectivePracticeSeconds = thisMonthInterviewsCount > 0
      ? thisMonthPracticeSeconds
      : allTimePracticeSeconds;

    const monthlyStats = {
      monthLabel: currentMonthLabel,
      shortMonth: shortMonthLabel,
      year: currentYear,
      avgScore: effectiveMonthScore,
      interviewsCount: effectiveInterviewsCount,
      questionsCount: effectiveSessionsCount,
      practiceTimeSeconds: effectivePracticeSeconds,
      practiceTimeMinutes: Math.round(effectivePracticeSeconds / 60),
      hasCurrentMonthActivity: thisMonthInterviewsCount > 0,
      prevMonthInterviewsCount,
      prevMonthPracticeSeconds,
      prevMonthAvgScore: prevMonthScoredCount > 0 ? Math.round(prevMonthScoreSum / prevMonthScoredCount) : 0,
      scoreDelta: prevMonthScoredCount > 0 && effectiveMonthScore > 0 
        ? effectiveMonthScore - Math.round(prevMonthScoreSum / prevMonthScoredCount) 
        : null
    };

    const allTimeStats = {
      avgScore: allTimeAvgScore,
      interviewsCount: history.length,
      questionsCount: totalSessions,
      practiceTimeSeconds: allTimePracticeSeconds,
      practiceTimeMinutes: Math.round(allTimePracticeSeconds / 60),
    };

    const latestResume = await Resume.findOne({ userId }).sort({ createdAt: -1 });
    let baseScore = effectiveMonthScore > 0 ? effectiveMonthScore : (allTimeAvgScore > 0 ? allTimeAvgScore : 72);

    if (latestResume && latestResume.score > 0) {
      baseScore = effectiveMonthScore > 0 
        ? Math.round((latestResume.score + effectiveMonthScore) / 2)
        : latestResume.score;
    }

    const skillData = [
      Math.min(100, Math.max(10, baseScore)),
      Math.min(100, Math.max(10, baseScore + 2)),
      Math.min(100, Math.max(10, baseScore - 2)),
      Math.min(100, Math.max(10, baseScore - 4)),
      Math.min(100, Math.max(10, baseScore + 1))
    ];

    res.status(200).json({
      history,
      performance: performanceData,
      skills: skillData,
      totalSessions,
      monthly: monthlyStats,
      allTime: allTimeStats
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics,
};
