import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { submissionAPI } from '../utils/api';

export default function ResultsPage() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await submissionAPI.getLeaderboard(contestId);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md p-4 sm:p-2 mb-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-600 mb-2 sm:mb-0">Results & Leaderboard</h1>
          <button onClick={() => navigate('/')} className="w-full sm:w-auto text-blue-600 hover:underline font-semibold">
            Back to Contests
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No submissions yet</div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                    <th className="px-6 py-4 text-left font-semibold">Rank</th>
                    <th className="px-6 py-4 text-left font-semibold">Name</th>
                    <th className="px-6 py-4 text-left font-semibold">Email</th>
                    <th className="px-6 py-4 text-center font-semibold">Score</th>
                    <th className="px-6 py-4 text-center font-semibold">Correct</th>
                    <th className="px-6 py-4 text-center font-semibold">Attempted</th>
                    <th className="px-6 py-4 text-center font-semibold">Finished At</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, index) => (
                    <tr
                      key={entry._id}
                      className={`border-b transition ${
                        index < 3 ? 'bg-gradient-to-r from-yellow-50 to-transparent' : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full font-bold ${
                          index === 0 ? 'bg-yellow-400 text-black' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-400 text-white' :
                          'bg-gray-200 text-gray-800'
                        }`}>
                          {entry.rank === 0 ? index + 1 : entry.rank}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{entry.name}</td>
                      <td className="px-6 py-4 text-gray-600">{entry.email}</td>
                      <td className="px-6 py-4 text-center font-bold text-blue-600">{entry.totalScore}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full font-semibold">
                          {entry.questionsCorrect}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">{entry.questionsAttempted}</td>
                      <td className="px-6 py-4 text-center text-gray-600 text-sm">
                        {entry.finishedAt ? new Date(entry.finishedAt).toLocaleString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
