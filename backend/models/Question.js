const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  contestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contest',
    required: true,
  },
  questionNumber: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['mcq', 'input', 'coding'],
    required: true,
  },
  questionText: {
    type: String,
    required: true,
  },
  // For MCQ
  options: [String],
  correctAnswer: String,
  // For Input type
  expectedAnswer: String,
  // For Coding
  inputFormat: String,
  outputFormat: String,
  visibleTestCases: [
    {
      input: String,
      output: String,
    },
  ],
  hiddenTestCases: [
    {
      input: String,
      output: String,
    },
  ],
  language: {
    type: String,
    default: 'javascript', // For coding questions
  },
  points: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Question', questionSchema);
