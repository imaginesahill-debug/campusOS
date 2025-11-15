import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contestAPI } from '../utils/api';

export default function AddQuestions() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [questionType, setQuestionType] = useState('mcq');
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [expectedAnswer, setExpectedAnswer] = useState('');
  const [inputFormat, setInputFormat] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [visibleTestCases, setVisibleTestCases] = useState([{ input: '', output: '' }]);
  const [hiddenTestCases, setHiddenTestCases] = useState([{ input: '', output: '' }]);
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddQuestion = async () => {
    if (!questionText) {
      setError('Question text is required');
      return;
    }

    if (questionType === 'mcq') {
      if (!correctAnswer || options.some((o) => !o)) {
        setError('Fill all options and select correct answer');
        return;
      }
    } else if (questionType === 'input' && !expectedAnswer) {
      setError('Expected answer is required');
      return;
    } else if (questionType === 'coding') {
      if (!inputFormat || !outputFormat || visibleTestCases.some((t) => !t.input || !t.output)) {
        setError('Fill input/output format and test cases');
        return;
      }
    }

    setLoading(true);
    try {
      const data = {
        contestId,
        questionNumber: currentQuestion,
        type: questionType,
        questionText,
        language,
      };

      if (questionType === 'mcq') {
        data.options = options;
        data.correctAnswer = correctAnswer;
      } else if (questionType === 'input') {
        data.expectedAnswer = expectedAnswer;
      } else if (questionType === 'coding') {
        data.inputFormat = inputFormat;
        data.outputFormat = outputFormat;
        data.visibleTestCases = visibleTestCases;
        data.hiddenTestCases = hiddenTestCases;
      }

      await contestAPI.addQuestion(data);
      resetForm();
      setCurrentQuestion(currentQuestion + 1);
    } catch (err) {
      setError(err.response?.data?.error || 'Error adding question');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setQuestionText('');
    setOptions(['', '', '', '']);
    setCorrectAnswer('');
    setExpectedAnswer('');
    setInputFormat('');
    setOutputFormat('');
    setVisibleTestCases([{ input: '', output: '' }]);
    setHiddenTestCases([{ input: '', output: '' }]);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Add Questions - Question {currentQuestion}</h1>

        {error && <div className="bg-red-100 text-red-700 p-4 rounded mb-6">{error}</div>}

        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">Question Type</label>
          <select
            value={questionType}
            onChange={(e) => {
              setQuestionType(e.target.value);
              resetForm();
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="mcq">MCQ (Multiple Choice)</option>
            <option value="input">Input Type (Text Answer)</option>
            <option value="coding">Coding Challenge</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-semibold mb-2">Question Text *</label>
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
            placeholder="Enter question"
          />
        </div>

        {questionType === 'mcq' && (
          <div className="space-y-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Options</h3>
            {options.map((option, index) => (
              <div key={index} className="flex gap-3 items-center">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...options];
                    newOptions[index] = e.target.value;
                    setOptions(newOptions);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md"
                  placeholder={`Option ${index + 1}`}
                />
                <input
                  type="radio"
                  name="correct"
                  checked={correctAnswer === option}
                  onChange={() => setCorrectAnswer(option)}
                  className="w-4 h-4"
                />
              </div>
            ))}
          </div>
        )}

        {questionType === 'input' && (
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Expected Answer *</label>
            <input
              type="text"
              value={expectedAnswer}
              onChange={(e) => setExpectedAnswer(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
              placeholder="Enter the expected answer"
            />
          </div>
        )}

        {questionType === 'coding' && (
          <div className="space-y-6 mb-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Programming Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Input Format *</label>
              <textarea
                value={inputFormat}
                onChange={(e) => setInputFormat(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md h-16"
                placeholder="Describe input format"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Output Format *</label>
              <textarea
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md h-16"
                placeholder="Describe output format"
              />
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3">Visible Test Cases</h4>
              {visibleTestCases.map((tc, index) => (
                <div key={index} className="mb-4 bg-gray-50 p-4 rounded">
                  <label className="block text-gray-700 font-semibold mb-2">Test Case {index + 1}</label>
                  <textarea
                    value={tc.input}
                    onChange={(e) => {
                      const newCases = [...visibleTestCases];
                      newCases[index].input = e.target.value;
                      setVisibleTestCases(newCases);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md mb-2 h-12"
                    placeholder="Input"
                  />
                  <textarea
                    value={tc.output}
                    onChange={(e) => {
                      const newCases = [...visibleTestCases];
                      newCases[index].output = e.target.value;
                      setVisibleTestCases(newCases);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md h-12"
                    placeholder="Expected Output"
                  />
                </div>
              ))}
              <button
                onClick={() => setVisibleTestCases([...visibleTestCases, { input: '', output: '' }])}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                + Add Visible Test Case
              </button>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-3">Hidden Test Cases</h4>
              {hiddenTestCases.map((tc, index) => (
                <div key={index} className="mb-4 bg-gray-50 p-4 rounded">
                  <label className="block text-gray-700 font-semibold mb-2">Hidden Test Case {index + 1}</label>
                  <textarea
                    value={tc.input}
                    onChange={(e) => {
                      const newCases = [...hiddenTestCases];
                      newCases[index].input = e.target.value;
                      setHiddenTestCases(newCases);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md mb-2 h-12"
                    placeholder="Input"
                  />
                  <textarea
                    value={tc.output}
                    onChange={(e) => {
                      const newCases = [...hiddenTestCases];
                      newCases[index].output = e.target.value;
                      setHiddenTestCases(newCases);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md h-12"
                    placeholder="Expected Output"
                  />
                </div>
              ))}
              <button
                onClick={() => setHiddenTestCases([...hiddenTestCases, { input: '', output: '' }])}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                + Add Hidden Test Case
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={handleAddQuestion}
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Adding...' : 'Add Question'}
          </button>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="flex-1 bg-gray-400 text-white py-3 rounded-md font-semibold hover:bg-gray-500"
          >
            Done & Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
