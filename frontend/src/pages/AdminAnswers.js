import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { contestAPI, submissionAPI } from '../utils/api';

export default function AdminAnswers() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editStates, setEditStates] = useState({});
  const [rankings, setRankings] = useState({});
  const [finalizing, setFinalizing] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const handleRankingChange = (registrationId, rank) => {
    setRankings((r) => ({ ...r, [registrationId]: rank }));
  };

  const handleFinalize = async () => {
    setFinalizing(true);
    const rankingArr = Object.entries(rankings).map(([registrationId, rank]) => ({ registrationId, rank: Number(rank) }));
    await submissionAPI.finalizeRanking(contestId, rankingArr);
    setFinalizing(false);
    fetchLeaderboard();
  };
  useEffect(() => {
    fetchLeaderboard();
  }, [contestId]);

  const fetchLeaderboard = async () => {
    setLoadingLeaderboard(true);
    try {
      const resp = await submissionAPI.getLeaderboard(contestId);
      setLeaderboard(resp.data);
    } catch (err) {
      // handle error
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [contestId]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const resp = await submissionAPI.getSubmissions({ contestId });
      setSubmissions(resp.data);
    } catch (err) {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (id, field, value) => {
    setEditStates((s) => ({
      ...s,
      [id]: { ...s[id], [field]: value },
    }));
  };

  const handleSave = async (id) => {
    const edit = editStates[id];
    if (!edit) return;
    await submissionAPI.updateSubmission(id, edit);
    fetchSubmissions();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Manual Grading</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div>
          <div className="overflow-x-auto">
            <table className="min-w-full border mb-8">
              <thead>
                <tr className="bg-gray-200">
                  <th className="p-2">User Name</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Question</th>
                  <th className="p-2">Answer</th>
                  <th className="p-2">Points</th>
                  <th className="p-2">Correct?</th>
                  <th className="p-2">Comment</th>
                  <th className="p-2">Actions</th>
                  <th className="p-2">Rank</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub._id} className="border-b">
                    <td className="p-2">{sub.name || sub.email}</td>
                    <td className="p-2">{sub.email}</td>
                    <td className="p-2">{sub.questionId?.questionText}</td>
                    <td className="p-2">{sub.userAnswer}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={editStates[sub._id]?.points ?? sub.points}
                        onChange={e => handleEditChange(sub._id, 'points', e.target.value)}
                        className="w-16 border rounded px-2"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={editStates[sub._id]?.isCorrect ?? sub.isCorrect}
                        onChange={e => handleEditChange(sub._id, 'isCorrect', e.target.value === 'true')}
                        className="border rounded px-2"
                      >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={editStates[sub._id]?.comment ?? ''}
                        onChange={e => handleEditChange(sub._id, 'comment', e.target.value)}
                        className="border rounded px-2"
                      />
                    </td>
                    <td className="p-2">
                      <button
                        onClick={() => handleSave(sub._id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded"
                      >
                        Save
                      </button>
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={rankings[sub.registrationId] ?? ''}
                        onChange={e => handleRankingChange(sub.registrationId, e.target.value)}
                        className="w-16 border rounded px-2"
                        placeholder="Rank"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={handleFinalize}
            disabled={finalizing}
            className="bg-green-600 text-white px-6 py-2 rounded font-semibold mb-8"
          >
            {finalizing ? 'Finalizing...' : 'Finalize Results'}
          </button>
          {/* Finalized Leaderboard Display */}
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4">Finalized Leaderboard</h2>
            {loadingLeaderboard ? (
              <div>Loading leaderboard...</div>
            ) : leaderboard.length === 0 ? (
              <div>No leaderboard data yet.</div>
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
      )}
    </div>
  )
}
