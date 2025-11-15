const Contest = require('../models/Contest');
const Question = require('../models/Question');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');

const createContest = async (req, res) => {
  try {
    const { title, description, isPaid, price, prizesPool, contestDate, contestTime, duration, totalQuestions } = req.body;

    if (!title || !description || !contestDate || !contestTime || !duration || !totalQuestions) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    let qrCodeUrl = null;
    if (req.file) {
      const uploadedFile = await uploadToCloudinary(req.file.buffer, 'campusOS/qrcodes');
      qrCodeUrl = uploadedFile.secure_url;
    }

    // Fix createdBy: use a valid ObjectId if hardcoded
    let createdBy = req.user.userId;
    if (createdBy === 'admin_static_id') {
      // Use a fixed valid ObjectId string
      createdBy = '000000000000000000000001';
    }

    // Fix prizesPool: parse if string
    let parsedPrizesPool = prizesPool;
    if (typeof prizesPool === 'string') {
      try {
        parsedPrizesPool = JSON.parse(prizesPool);
      } catch (e) {
        parsedPrizesPool = [];
      }
    }

    const contest = new Contest({
      title,
      description,
      createdBy,
      isPaid,
      price: isPaid ? price : 0,
      qrCodeUrl,
      prizesPool: parsedPrizesPool,
      contestDate,
      contestTime,
      duration,
      totalQuestions,
      status: 'draft',
    });

    await contest.save();

    res.status(201).json({
      message: 'Contest created successfully',
      contest,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addQuestion = async (req, res) => {
  try {
    const { contestId, questionNumber, type, questionText, options, correctAnswer, expectedAnswer, inputFormat, outputFormat, visibleTestCases, hiddenTestCases, language, points } = req.body;

    if (!contestId || !questionNumber || !type || !questionText) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const contest = await Contest.findById(contestId);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    if (questionNumber > contest.totalQuestions) {
      return res.status(400).json({ error: 'Question number exceeds total questions' });
    }

    const question = new Question({
      contestId,
      questionNumber,
      type,
      questionText,
      options: type === 'mcq' ? options : undefined,
      correctAnswer: type === 'mcq' ? correctAnswer : undefined,
      expectedAnswer: type === 'input' ? expectedAnswer : undefined,
      inputFormat: type === 'coding' ? inputFormat : undefined,
      outputFormat: type === 'coding' ? outputFormat : undefined,
      visibleTestCases: type === 'coding' ? visibleTestCases : undefined,
      hiddenTestCases: type === 'coding' ? hiddenTestCases : undefined,
      language: type === 'coding' ? language : undefined,
      points: points || 1,
    });

    await question.save();

    const totalAddedQuestions = await Question.countDocuments({ contestId });
    if (totalAddedQuestions === contest.totalQuestions) {
      contest.status = 'upcoming';
      await contest.save();
    }

    res.status(201).json({
      message: 'Question added successfully',
      question,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getContestDetails = async (req, res) => {
  try {
    const { contestId } = req.params;
    const contest = await Contest.findById(contestId);

    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    const questions = await Question.find({ contestId });

    res.json({
      contest,
      questions,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllContests = async (req, res) => {
  try {
    // Return all contests for both admin and user views
    const contests = await Contest.find({}).sort({ createdAt: -1 });
    res.json(contests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateContestStatus = async (req, res) => {
  try {
    const { contestId } = req.params;
    const { status } = req.body;

    const validStatuses = ['draft', 'upcoming', 'live', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const contest = await Contest.findByIdAndUpdate(contestId, { status }, { new: true });
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }

    res.json({
      message: 'Contest status updated',
      contest,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createContest,
  addQuestion,
  getContestDetails,
  getAllContests,
  updateContestStatus,
};
