// Manual ranking and finalization
const finalizeManualRanking = async (req, res) => {
  try {
    const { contestId } = req.params;
    const { rankings } = req.body; // [{registrationId, rank}]
    if (!Array.isArray(rankings)) {
      return res.status(400).json({ error: 'Rankings must be an array' });
    }
    for (const entry of rankings) {
      const { registrationId, rank } = entry;
      if (!registrationId || rank === undefined) continue;
      await require('../models/Leaderboard').findOneAndUpdate(
        { contestId, registrationId },
        { rank },
        { upsert: true, new: true }
      );
    }
    res.json({ message: 'Manual ranking finalized' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Update submission for manual grading
const updateSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { points, isCorrect, comment } = req.body;
    const submission = await Submission.findById(id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    if (points !== undefined) submission.points = points;
    if (isCorrect !== undefined) submission.isCorrect = isCorrect;
    if (comment !== undefined) submission.comment = comment;
    await submission.save();
    res.json({ message: 'Submission updated', submission });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const Submission = require('../models/Submission');
const Leaderboard = require('../models/Leaderboard');
const Question = require('../models/Question');
const Registration = require('../models/Registration');
const { executeCode } = require('../utils/judge0');

const submitAnswer = async (req, res) => {
  try {
    const { contestId, registrationId, questionId, userAnswer } = req.body;

    if (!contestId || !registrationId || !questionId || !userAnswer) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const registration = await Registration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    let isCorrect = false;
    let points = 0;

    if (question.type === 'mcq') {
      isCorrect = userAnswer.trim() === question.correctAnswer.trim();
      points = isCorrect ? question.points : 0;
    } else if (question.type === 'input') {
      isCorrect = userAnswer.trim() === question.expectedAnswer.trim();
      points = isCorrect ? question.points : 0;
    } else if (question.type === 'coding') {
      // Will be evaluated later after code execution
      points = question.points;
    }

    const submission = new Submission({
      contestId,
      registrationId,
      email: registration.email,
      questionId,
      userAnswer,
      isCorrect,
      points,
    });

    await submission.save();

    res.status(201).json({
      message: 'Answer submitted',
      submission,
      isCorrect,
      points,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const executeCodeSubmission = async (req, res) => {
  try {
    const { submissionId, language } = req.body;

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    const question = await Question.findById(submission.questionId);
    const visibleResults = [];
    let allCorrect = true;

    // Test against visible test cases first
    for (const testCase of question.visibleTestCases) {
      try {
        const result = await executeCode(submission.userAnswer, language, testCase.input);
        const output = result.stdout?.trim() || '';
        const expected = testCase.output.trim();
        const passed = output === expected;

        visibleResults.push({
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: output,
          passed,
        });

        if (!passed) allCorrect = false;
      } catch (error) {
        visibleResults.push({
          input: testCase.input,
          error: error.message,
          passed: false,
        });
        allCorrect = false;
      }
    }

    // Test against hidden test cases
    let hiddenTestsPassed = 0;
    for (const testCase of question.hiddenTestCases) {
      try {
        const result = await executeCode(submission.userAnswer, language, testCase.input);
        const output = result.stdout?.trim() || '';
        const expected = testCase.output.trim();
        if (output === expected) {
          hiddenTestsPassed++;
        }
      } catch (error) {
        // Silent fail for hidden tests
      }
    }

    const finalIsCorrect = allCorrect && hiddenTestsPassed === question.hiddenTestCases.length;
    submission.isCorrect = finalIsCorrect;
    submission.points = finalIsCorrect ? question.points : 0;
    await submission.save();

    res.json({
      message: 'Code executed',
      visibleTestResults: visibleResults,
      hiddenTestsPassed,
      totalHiddenTests: question.hiddenTestCases.length,
      isCorrect: finalIsCorrect,
      points: submission.points,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSubmissions = async (req, res) => {
  try {
    const { contestId, registrationId } = req.query;

    const filter = {};
    if (contestId) filter.contestId = contestId;
    if (registrationId) filter.registrationId = registrationId;

    const submissions = await Submission.find(filter)
      .populate('questionId', 'questionText type')
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const calculateLeaderboard = async (req, res) => {
  try {
    const { contestId } = req.params;

    // Get all approved registrations
    const registrations = await Registration.find({ contestId, status: 'approved' });

    const scores = {};

    // Calculate scores for each registration
    for (const reg of registrations) {
      const submissions = await Submission.find({
        contestId,
        registrationId: reg._id,
      });

      const totalScore = submissions.reduce((sum, sub) => sum + (sub.points || 0), 0);
      const correctCount = submissions.filter((sub) => sub.isCorrect).length;

      scores[reg._id.toString()] = {
        registrationId: reg._id,
        email: reg.email,
        name: reg.name,
        totalScore,
        correctCount,
        totalAttempted: submissions.length,
        lastSubmitted: submissions[submissions.length - 1]?.submittedAt,
      };
    }

    // Sort by score (desc) then by time (asc)
    const sortedScores = Object.values(scores).sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      return new Date(a.lastSubmitted) - new Date(b.lastSubmitted);
    });

    // Update or create leaderboard entries
    let rank = 1;
    for (const score of sortedScores) {
      await Leaderboard.findOneAndUpdate(
        { contestId, registrationId: score.registrationId },
        {
          rank,
          totalScore: score.totalScore,
          questionsCorrect: score.correctCount,
          questionsAttempted: score.totalAttempted,
          finishedAt: score.lastSubmitted,
        },
        { upsert: true, new: true }
      );
      rank++;
    }

    const leaderboard = await Leaderboard.find({ contestId }).sort({ rank: 1 });
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Direct code execution for coding questions (no submission record)
const executeCodeDirect = async (req, res) => {
  try {
    const { questionId, sourceCode, language } = req.body;
    if (!questionId || !sourceCode || !language) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    const visibleResults = [];
    let allCorrect = true;
    for (const testCase of question.visibleTestCases) {
      try {
        const result = await executeCode(sourceCode, language, testCase.input);
        const output = result.stdout?.trim() || '';
        const expected = testCase.output.trim();
        const passed = output === expected;
        visibleResults.push({
          input: testCase.input,
          expectedOutput: expected,
          actualOutput: output,
          passed,
        });
        if (!passed) allCorrect = false;
      } catch (error) {
        visibleResults.push({
          input: testCase.input,
          error: error.message,
          passed: false,
        });
        allCorrect = false;
      }
    }
    res.json({
      message: 'Code executed',
      visibleTestResults: visibleResults,
      allPassed: allCorrect,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  submitAnswer,
  executeCodeSubmission,
  getSubmissions,
  calculateLeaderboard,
  executeCodeDirect,
  updateSubmission,
  finalizeManualRanking,
};
