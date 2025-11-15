import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function AdminContests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      console.log('Fetching contests for admin...');
      const response = await contestAPI.getAllContests();
      console.log('Admin contests fetched:', response.data);
      setContests(response.data);
    } catch (error) {
      console.error('Error fetching contests:', error.message, error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-500';
      case 'upcoming':
        return 'bg-blue-500';
      case 'live':
        return 'bg-green-500';
      case 'completed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">All Contests</h1>
          <div className="flex gap-4">
            <button onClick={() => navigate('/admin/dashboard')} className="bg-blue-700 px-4 py-2 rounded-md hover:bg-blue-800">
              Approvals
            </button>
            <button onClick={() => navigate('/admin/create-contest')} className="bg-green-500 px-4 py-2 rounded-md hover:bg-green-600">
              + Create Contest
            </button>
            <button onClick={() => { logout(); navigate('/admin/login'); }} className="bg-red-500 px-4 py-2 rounded-md hover:bg-red-600">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : contests.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No contests created yet</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contests.map((contest) => (
              <div key={contest._id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{contest.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{contest.description}</p>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-700"><strong>Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-700"><strong>Time:</strong> {contest.contestTime}</p>
                  <p className="text-sm text-gray-700"><strong>Duration:</strong> {contest.duration} mins</p>
                  <p className="text-sm text-gray-700"><strong>Questions:</strong> {contest.totalQuestions}</p>
                  <p className="text-sm text-gray-700">
                    <strong>Type:</strong> {contest.isPaid ? `Paid (₹${contest.price})` : 'Free'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`text-white px-3 py-1 rounded-md text-sm font-semibold ${getStatusColor(contest.status)}`}>
                    {contest.status.toUpperCase()}
                  </span>
                  <button
                    onClick={() => navigate(`/admin/contests/${contest._id}`)}
                    className="flex-1 bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 text-sm"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
