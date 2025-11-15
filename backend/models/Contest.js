const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isPaid: {
    type: Boolean,
    default: false,
  },
  price: {
    type: Number,
    default: 0,
  },
  qrCodeUrl: {
    type: String,
    default: null,
  },
  prizesPool: [
    {
      rank: Number,
      prize: String,
    },
  ],
  contestDate: {
    type: Date,
    required: true,
  },
  contestTime: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true, // in minutes
  },
  totalQuestions: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'upcoming', 'live', 'completed'],
    default: 'draft',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Contest', contestSchema);
