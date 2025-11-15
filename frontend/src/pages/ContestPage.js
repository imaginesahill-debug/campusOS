import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contestAPI, submissionAPI, registrationAPI } from '../utils/api';

export default function ContestPage() {
  const { contestId, registrationId } = useParams();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchContestData();
  }, []);

  useEffect(() => {
    if (contest && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && contest) {
      handleSubmitContest();
    }
  }, [timeLeft, contest]);

  const fetchContestData = async () => {
    try {
      const response = await contestAPI.getContestDetails(contestId);
      setContest(response.data.contest);
      setQuestions(response.data.questions);
      setTimeLeft(response.data.contest.duration * 60);
    } catch (error) {
      console.error('Error fetching contest:', error);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSaveAndNext = async () => {
    const question = questions[currentQuestionIndex];
    if (answers[question._id]) {
      try {
        await submissionAPI.submitAnswer({
          contestId,
          registrationId,
          questionId: question._id,
          userAnswer: answers[question._id],
        });
      } catch (error) {
        console.error('Error saving answer:', error);
      }
    }
    handleNextQuestion();
  };

  const handleSubmitContest = async () => {
    setLoading(true);
    try {
      // Submit all remaining answers
      for (const question of questions) {
        if (answers[question._id]) {
          await submissionAPI.submitAnswer({
            contestId,
            registrationId,
            questionId: question._id,
            userAnswer: answers[question._id],
          });
        }
      }
      setSubmitted(true);
      alert('Contest submitted successfully!');
      navigate(`/results/${contestId}`);
    } catch (error) {
      console.error('Error submitting contest:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!contest || questions.length === 0) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">{contest.title}</h1>
            <p className="text-sm text-blue-100">Question {currentQuestionIndex + 1} of {questions.length}</p>
          </div>
          <div className="text-3xl font-bold">{formatTime(timeLeft)}</div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-4 gap-6">
        {/* Left Sidebar - Question List */}
        <div className="col-span-1 bg-white rounded-lg shadow-lg p-4 h-fit">
          <h3 className="text-lg font-bold mb-4 text-gray-800">Questions</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {questions.map((q, index) => (
              <button
                key={q._id}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-full p-2 rounded-md text-sm font-semibold transition ${
                  index === currentQuestionIndex
                    ? 'bg-blue-600 text-white'
                    : answers[q._id]
                    ? 'bg-green-200 text-green-800'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                Q{index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Right Content - Question */}
        <div className="col-span-3 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Question {currentQuestionIndex + 1}: {currentQuestion.questionText}
          </h2>

          {currentQuestion.type === 'mcq' && (
            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((option, index) => (
                <label key={index} className="flex items-center p-4 border border-gray-300 rounded-lg hover:bg-blue-50 cursor-pointer">
                  <input
                    type="radio"
                    name={`question-${currentQuestion._id}`}
                    value={option}
                    checked={answers[currentQuestion._id] === option}
                    onChange={() => handleAnswerChange(currentQuestion._id, option)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="ml-3 text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          )}

          {currentQuestion.type === 'input' && (
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Your Answer</label>
              <input
                type="text"
                value={answers[currentQuestion._id] || ''}
                onChange={(e) => handleAnswerChange(currentQuestion._id, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your answer"
              />
            </div>
          )}

          {currentQuestion.type === 'coding' && (
            <div className="space-y-4 mb-6">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Input Format</h3>
                <p className="bg-gray-50 p-4 rounded-md text-gray-700">{currentQuestion.inputFormat}</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Output Format</h3>
                <p className="bg-gray-50 p-4 rounded-md text-gray-700">{currentQuestion.outputFormat}</p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Sample Test Cases</h3>
                {currentQuestion.visibleTestCases.map((tc, index) => (
                  <div key={index} className="mb-3 p-3 bg-gray-50 rounded-md border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700">Test Case {index + 1}</p>
                    <p className="text-xs text-gray-600"><strong>Input:</strong> {tc.input}</p>
                    <p className="text-xs text-gray-600"><strong>Output:</strong> {tc.output}</p>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Your Code</label>
                <textarea
                  value={answers[currentQuestion._id] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion._id, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm h-40"
                  placeholder="Write your code here..."
                />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-4">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="flex-1 bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500 disabled:opacity-50 font-semibold"
            >
              ← Previous
            </button>
            <button
              onClick={handleSaveAndNext}
              className="flex-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700 font-semibold"
            >
              Save & Next
            </button>
            <button
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex === questions.length - 1}
              className="flex-1 bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500 disabled:opacity-50 font-semibold"
            >
              Next →
            </button>
            <button
              onClick={handleSubmitContest}
              disabled={loading}
              className="flex-1 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 disabled:opacity-50 font-semibold"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
