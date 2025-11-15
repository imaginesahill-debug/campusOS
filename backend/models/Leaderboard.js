const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  contestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contest',
    required: true,
  },
  registrationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Registration',
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  rank: {
    type: Number,
    default: 0,
  },
  totalScore: {
    type: Number,
    default: 0,
  },
  totalTime: {
    type: Number,
    default: 0, // in seconds
  },
  questionsAttempted: {
    type: Number,
    default: 0,
  },
  questionsCorrect: {
    type: Number,
    default: 0,
  },
  finishedAt: {
    type: Date,
    default: null,
  },
});

// Create compound index for unique entry per contest per email
leaderboardSchema.index({ contestId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
