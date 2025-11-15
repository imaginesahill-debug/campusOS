import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function CreateContest() {
  const [step, setStep] = useState(1);
  const [contestData, setContestData] = useState({
    title: '',
    description: '',
    isPaid: false,
    price: 0,
    contestDate: '',
    contestTime: '',
    duration: 0,
    totalQuestions: 0,
    prizesPool: [],
  });
  const [qrFile, setQrFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { token } = useAuth();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setContestData({
      ...contestData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handlePrizeChange = (index, field, value) => {
    const prizes = [...contestData.prizesPool];
    prizes[index] = { ...prizes[index], [field]: value };
    setContestData({ ...contestData, prizesPool: prizes });
  };

  const addPrize = () => {
    setContestData({
      ...contestData,
      prizesPool: [...contestData.prizesPool, { rank: contestData.prizesPool.length + 1, prize: '' }],
    });
  };

  const removePrize = (index) => {
    setContestData({
      ...contestData,
      prizesPool: contestData.prizesPool.filter((_, i) => i !== index),
    });
  };

  const handleCreateContest = async () => {
    if (!contestData.title || !contestData.description || !contestData.contestDate || !contestData.contestTime || !contestData.totalQuestions) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', contestData.title);
      formData.append('description', contestData.description);
      formData.append('isPaid', contestData.isPaid);
      formData.append('price', contestData.price);
      formData.append('contestDate', contestData.contestDate);
      formData.append('contestTime', contestData.contestTime);
      formData.append('duration', contestData.duration);
      formData.append('totalQuestions', contestData.totalQuestions);
      formData.append('prizesPool', JSON.stringify(contestData.prizesPool));
      if (qrFile) formData.append('qrCode', qrFile);

      const response = await contestAPI.createContest(formData);
      navigate(`/admin/add-questions/${response.data.contest._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating contest');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Create Contest</h1>

        {error && <div className="bg-red-100 text-red-700 p-4 rounded mb-6">{error}</div>}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Step 1: Basic Details</h2>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Contest Title *</label>
              <input
                type="text"
                name="title"
                value={contestData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter contest title"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Description *</label>
              <textarea
                name="description"
                value={contestData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                placeholder="Enter contest description"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isPaid"
                checked={contestData.isPaid}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600"
              />
              <label className="ml-2 text-gray-700 font-semibold">This is a Paid Contest</label>
            </div>

            {contestData.isPaid && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  value={contestData.price}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter price"
                  min="0"
                />
              </div>
            )}

            {contestData.isPaid && (
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Upload QR Code</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setQrFile(e.target.files[0])}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>
            )}

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Contest Date *</label>
              <input
                type="date"
                name="contestDate"
                value={contestData.contestDate}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Contest Time *</label>
              <input
                type="time"
                name="contestTime"
                value={contestData.contestTime}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Duration (minutes) *</label>
              <input
                type="number"
                name="duration"
                value={contestData.duration}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Total Questions *</label>
              <input
                type="number"
                name="totalQuestions"
                value={contestData.totalQuestions}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700"
            >
              Next: Add Prizes
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Step 2: Prize Pool</h2>

            {contestData.prizesPool.map((prize, index) => (
              <div key={index} className="flex gap-4 items-end bg-gray-50 p-4 rounded">
                <div className="flex-1">
                  <label className="block text-gray-700 font-semibold mb-2">Rank {index + 1}</label>
                  <input type="number" value={prize.rank} disabled className="w-full px-4 py-2 bg-gray-200 rounded-md" />
                </div>
                <div className="flex-1">
                  <label className="block text-gray-700 font-semibold mb-2">Prize</label>
                  <input
                    type="text"
                    value={prize.prize}
                    onChange={(e) => handlePrizeChange(index, 'prize', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., ₹5000"
                  />
                </div>
                <button
                  onClick={() => removePrize(index)}
                  className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}

            <button onClick={addPrize} className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 font-semibold">
              + Add Prize Rank
            </button>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-gray-400 text-white py-3 rounded-md font-semibold hover:bg-gray-500"
              >
                Back
              </button>
              <button
                onClick={handleCreateContest}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? 'Creating...' : 'Create Contest & Add Questions'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
