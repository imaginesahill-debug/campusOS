import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestAPI, registrationAPI } from '../utils/api';
import { AuthContext } from '../context/AuthContext';

export default function UserLanding() {
  const [upcomingContests, setUpcomingContests] = useState([]);
  const [pastContests, setPastContests] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchContests();
  }, []);

  useEffect(() => {
    if (!user) return;
    upcomingContests.forEach((c) => {
      if (!registrationStatuses[c._id]) checkRegistration(c._id);
    });
  }, [upcomingContests, user]);

  const fetchContests = async () => {
    setLoading(true);
    try {
      console.log('Fetching contests...');
      const response = await contestAPI.getAllContests();
      console.log('Contests fetched:', response.data);
      const now = new Date();
      
      // Consider contests with status 'upcoming' as upcoming regardless
      // Also treat contests with a future contestDate as upcoming. Otherwise mark as past/completed.
      const upcoming = response.data.filter((c) => {
        try {
          const contestDate = new Date(c.contestDate);
          return c.status === 'upcoming' || contestDate > now;
        } catch (e) {
          return c.status === 'upcoming';
        }
      });

      const past = response.data.filter((c) => {
        try {
          const contestDate = new Date(c.contestDate);
          return c.status === 'completed' || (contestDate <= now && c.status !== 'upcoming');
        } catch (e) {
          return c.status === 'completed';
        }
      });
      
      console.log('Upcoming:', upcoming.length, 'Past:', past.length);
      setUpcomingContests(upcoming);
      setPastContests(past);
    } catch (error) {
      console.error('Error fetching contests:', error.message, error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const shareContest = (contest) => {
    const text = `Check out this contest: ${contest.title} - ${contest.description}`;
    const url = `${window.location.origin}?contest=${contest._id}`;
    if (navigator.share) {
      navigator.share({ title: contest.title, text, url });
    } else {
      navigator.clipboard.writeText(url);
      alert('Contest link copied to clipboard!');
    }
  };

  // Registration status per contest for current user
  const [registrationStatuses, setRegistrationStatuses] = useState({});

  const checkRegistration = async (contestId) => {
    if (!user) return;
    try {
      const resp = await registrationAPI.getRegistrationStatus({ contestId, email: user.email });
      setRegistrationStatuses((s) => ({ ...s, [contestId]: resp.data.status }));
    } catch (err) {
      // ignore not found
      if (err.response?.status === 404) {
        setRegistrationStatuses((s) => ({ ...s, [contestId]: null }));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Campus Contests</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/results')} className="text-blue-600 hover:underline font-semibold">
              View Results
            </button>
            {!user ? (
              <>
                <button onClick={() => navigate('/auth')} className="text-sm text-gray-700 hover:underline">
                  Login / Signup
                </button>
              </>
            ) : (
              <>
                {user.role === 'admin' ? (
                  <>
                    <button onClick={() => navigate('/admin/dashboard')} className="text-sm text-gray-700 hover:underline">
                      Dashboard
                    </button>
                    <button onClick={() => navigate('/admin/contests')} className="text-sm text-gray-700 hover:underline">
                      Contests
                    </button>
                    <button onClick={() => navigate('/admin/create-contest')} className="text-sm text-gray-700 hover:underline">
                      Create Contest
                    </button>
                  </>
                ) : null}

                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="text-sm text-red-600 hover:underline"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        {/* Upcoming Contests */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Upcoming Contests</h2>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : upcomingContests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No upcoming contests</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingContests.map((contest) => (
                <div key={contest._id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{contest.title}</h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">{contest.description}</p>
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-700"><strong>📅 Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-700"><strong>⏰ Time:</strong> {contest.contestTime}</p>
                    <p className="text-sm text-gray-700"><strong>🏆 Prize Pool:</strong> {contest.prizesPool.length > 0 ? contest.prizesPool.map(p => p.prize).join(', ') : 'No prizes'}</p>
                    <p className="text-sm text-gray-700"><strong>Type:</strong> {contest.isPaid ? `💰 Paid (₹${contest.price})` : '🆓 Free'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => shareContest(contest)}
                      className="flex-1 bg-gray-200 text-gray-800 px-3 py-2 rounded-md hover:bg-gray-300 font-semibold"
                    >
                      📤 Share
                    </button>
                    {user ? (
                      (() => {
                        const status = registrationStatuses[contest._id];
                        if (!status) {
                          return (
                            <button
                              onClick={() => navigate(`/register/${contest._id}`)}
                              className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 font-semibold"
                            >
                              Register
                            </button>
                          );
                        }
                        if (status === 'pending') {
                          return (
                            <button className="flex-1 bg-yellow-400 text-white px-3 py-2 rounded-md font-semibold" disabled>
                              Pending
                            </button>
                          );
                        }
                        if (status === 'approved') {
                          return (
                            <button
                              onClick={async () => {
                                // Navigate to contest start (uses registration status lookup on contest page)
                                navigate(`/contest/${contest._id}`);
                              }}
                              className="flex-1 bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 font-semibold"
                            >
                              Join Now
                            </button>
                          );
                        }
                        return (
                          <button className="flex-1 bg-red-600 text-white px-3 py-2 rounded-md font-semibold" disabled>
                            {status}
                          </button>
                        );
                      })()
                    ) : (
                      <button
                        onClick={() => navigate(`/auth?redirect=${encodeURIComponent(`/register/${contest._id}`)}`)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 font-semibold"
                      >
                        Login to Register
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past Contests */}
        {pastContests.length > 0 && (
          <section>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Past Contests</h2>
            <div className="grid grid-cols-1 gap-6">
              {pastContests.slice(0, 1).map((contest) => (
                <div key={contest._id} className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg shadow-lg p-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">{contest.title}</h3>
                  <p className="mb-4 line-clamp-2">{contest.description}</p>
                  <button
                    onClick={() => navigate(`/results/${contest._id}`)}
                    className="bg-white text-blue-600 px-6 py-2 rounded-md font-semibold hover:bg-gray-100"
                  >
                    View Results & Leaderboard
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
