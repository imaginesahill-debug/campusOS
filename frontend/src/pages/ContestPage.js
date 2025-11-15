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
  const [codingLanguages, setCodingLanguages] = useState({});
  const [executionResults, setExecutionResults] = useState({});
  const [runLoading, setRunLoading] = useState(false);
    // Run code against visible test cases (no submission record)
    const handleRunCode = async () => {
      const question = questions[currentQuestionIndex];
      if (question.type !== 'coding') return;
      const code = answers[question._id] || '';
      const lang = codingLanguages[question._id] || 'python';
      if (!code.trim()) return;
      setRunLoading(true);
      try {
        // Use direct execute endpoint if available, else fallback to submissionAPI.executeCode
        const resp = await submissionAPI.executeCode({
          questionId: question._id,
          sourceCode: code,
          language: lang,
        });
        setExecutionResults((r) => ({ ...r, [question._id]: resp.data || resp }));
      } catch (err) {
        setExecutionResults((r) => ({ ...r, [question._id]: { error: err.message } }));
      } finally {
        setRunLoading(false);
      }
    };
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

  const handleLanguageChange = (questionId, lang) => {
    setCodingLanguages({ ...codingLanguages, [questionId]: lang });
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
        const resp = await submissionAPI.submitAnswer({
          contestId,
          registrationId,
          questionId: question._id,
          userAnswer: answers[question._id],
        });

        // If coding question, execute the code against visible tests
        if (question.type === 'coding') {
          const submissionId = resp.data.submission._id;
          const lang = codingLanguages[question._id] || 'python';
          try {
            const execResp = await submissionAPI.executeCode({ submissionId, language: lang });
            setExecutionResults((r) => ({ ...r, [question._id]: execResp.data }));
          } catch (err) {
            console.error('Code execution error:', err);
          }
        }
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
          const resp = await submissionAPI.submitAnswer({
            contestId,
            registrationId,
            questionId: question._id,
            userAnswer: answers[question._id],
          });

          // For coding questions, execute tests after submission
          if (question.type === 'coding') {
            const submissionId = resp.data.submission._id;
            const lang = codingLanguages[question._id] || 'python';
            try {
              const execResp = await submissionAPI.executeCode({ submissionId, language: lang });
              setExecutionResults((r) => ({ ...r, [question._id]: execResp.data }));
            } catch (err) {
              console.error('Code execution error during final submit:', err);
            }
          }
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
      <div className="bg-blue-600 text-white p-4 sm:p-2 shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{contest.title}</h1>
            <p className="text-sm text-blue-100">Question {currentQuestionIndex + 1} of {questions.length}</p>
          </div>
          <div className="text-3xl font-bold">{formatTime(timeLeft)}</div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-6">
        {/* Left Sidebar - Question List */}
        <div className="sm:col-span-1 bg-white rounded-lg shadow-lg p-4 h-fit mb-4 sm:mb-0">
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
        <div className="sm:col-span-3 bg-white rounded-lg shadow-lg p-4 sm:p-8">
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
              <div className="flex gap-4 mb-4">
                <button
                  onClick={handleRunCode}
                  disabled={runLoading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {runLoading ? 'Running...' : 'Run'}
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-semibold mb-2">Language</label>
                <select
                  value={codingLanguages[currentQuestion._id] || 'python'}
                  onChange={(e) => handleLanguageChange(currentQuestion._id, e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                  <option value="c">C</option>
                </select>
              </div>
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

              {executionResults[currentQuestion._id] && (
                <div className="mt-4 bg-gray-50 p-4 rounded border border-gray-200">
                  <h4 className="font-semibold mb-2">Visible Test Results</h4>
                  {executionResults[currentQuestion._id].visibleTestResults?.map((r, i) => (
                    <div key={i} className="mb-2">
                      <div className="text-sm"><strong>Input:</strong> {r.input}</div>
                      <div className="text-sm"><strong>Expected:</strong> {r.expectedOutput}</div>
                      <div className="text-sm"><strong>Output:</strong> {r.actualOutput || r.error}</div>
                      <div className={`text-sm font-semibold ${r.passed ? 'text-green-600' : 'text-red-600'}`}>{r.passed ? 'Passed' : 'Failed'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-6">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="w-full sm:flex-1 bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500 disabled:opacity-50 font-semibold"
            >
              ← Previous
            </button>
            <button
              onClick={handleSaveAndNext}
              className="w-full sm:flex-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700 font-semibold"
            >
              Save & Next
            </button>
            <button
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex === questions.length - 1}
              className="w-full sm:flex-1 bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500 disabled:opacity-50 font-semibold"
            >
              Next →
            </button>
            <button
              onClick={handleSubmitContest}
              disabled={loading}
              className="w-full sm:flex-1 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 disabled:opacity-50 font-semibold"
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
