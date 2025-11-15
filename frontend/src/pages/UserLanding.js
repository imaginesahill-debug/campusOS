import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestAPI, registrationAPI } from '../utils/api';
import { AuthContext } from '../context/AuthContext';

export default function UserLanding() {
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
    document.body.className = darkMode ? 'bg-black' : 'bg-white';
  }, [darkMode]);
  const [upcomingContests, setUpcomingContests] = useState([]);
  const [pastContests, setPastContests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchContests();
  }, []);

  useEffect(() => {
    if (!user) return;
    upcomingContests.forEach((c) => {
      if (registrationStatuses[c._id] === undefined) checkRegistration(c._id);
    });
  }, [upcomingContests, user]);

  const fetchContests = async () => {
    setLoading(true);
    try {
      console.log('Fetching contests...');
      const response = await contestAPI.getAllContests();
      console.log('Contests fetched:', response.data);
      const now = new Date();
      
      // Use hasContestEnded for accurate sectioning
      const upcoming = response.data.filter((c) => !hasContestEnded(c));
      const past = response.data.filter((c) => hasContestEnded(c));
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
      // store both status and registration object for navigation
      setRegistrationStatuses((s) => ({ ...s, [contestId]: { status: resp.data.status, registration: resp.data.registration } }));
    } catch (err) {
      // ignore not found
      if (err.response?.status === 404) {
        setRegistrationStatuses((s) => ({ ...s, [contestId]: null }));
      }
    }
  };

  // Returns true if the contest's end time is in the past
  const hasContestEnded = (contest) => {
    try {
      const now = new Date();
      // contest.contestDate is stored as an ISO date (Date). Create a start datetime and apply contestTime (HH:MM)
      const start = new Date(contest.contestDate);
      if (contest.contestTime) {
        const [hh, mm] = contest.contestTime.split(':').map((s) => parseInt(s, 10));
        if (!isNaN(hh)) start.setHours(hh);
        if (!isNaN(mm)) start.setMinutes(mm);
        start.setSeconds(0);
        start.setMilliseconds(0);
      }

      // If duration available, add to start to get end time
      let end = new Date(start);
      if (contest.duration && !isNaN(contest.duration)) {
        end = new Date(start.getTime() + contest.duration * 60 * 1000);
      }

      return now > end;
    } catch (e) {
      return false;
    }
  };

  // Theme classes
  const themeBg = darkMode ? 'bg-black' : 'bg-gray-50';
  const themeCard = darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-800';
  const themeInput = darkMode ? 'bg-gray-800 text-blue-200 border-gray-700' : 'bg-white text-blue-900 border-gray-300';
  const themeButton = darkMode ? 'bg-blue-900 text-white hover:bg-blue-800' : 'bg-blue-600 text-white hover:bg-blue-700';

  // Filter contests by search
  const filterContests = (contests) => {
    if (!searchTerm.trim()) return contests;
    const term = searchTerm.toLowerCase();
    return contests.filter(c =>
      c.title.toLowerCase().includes(term) ||
      c.description.toLowerCase().includes(term)
    );
  };

  // Sort past contests by end time descending
  const sortedPastContests = [...pastContests].sort((a, b) => {
    const aEnd = new Date(a.contestDate);
    const bEnd = new Date(b.contestDate);
    return bEnd - aEnd;
  });

  return (
    <div className={`min-h-screen ${themeBg}`}>
      <nav className={`${darkMode ? 'bg-gray-900' : 'bg-white'} shadow-md p-4 sm:p-2`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <h1 className={`text-2xl sm:text-3xl font-bold ${darkMode ? 'text-blue-300' : 'text-blue-600'} mb-2 sm:mb-0`}>Campus Contests</h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className={`w-full sm:w-auto px-3 py-2 rounded-md font-semibold border ${darkMode ? 'border-blue-400 text-blue-300 bg-gray-800' : 'border-blue-600 text-blue-600 bg-white'} mr-2`}
            >
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button onClick={() => navigate('/results')} className="w-full sm:w-auto text-blue-600 hover:underline font-semibold">
              View Results
            </button>
            {!user ? (
              <>
                <button onClick={() => navigate('/auth')} className="w-full sm:w-auto text-sm text-gray-700 hover:underline">
                  Login / Signup
                </button>
              </>
            ) : (
              <>
                {user.role === 'admin' ? (
                  <>
                    <button onClick={() => navigate('/admin/dashboard')} className="w-full sm:w-auto text-sm text-gray-700 hover:underline">
                      Dashboard
                    </button>
                    <button onClick={() => navigate('/admin/contests')} className="w-full sm:w-auto text-sm text-gray-700 hover:underline">
                      Contests
                    </button>
                    <button onClick={() => navigate('/admin/create-contest')} className="w-full sm:w-auto text-sm text-gray-700 hover:underline">
                      Create Contest
                    </button>
                  </>
                ) : null}

                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="w-full sm:w-auto text-sm text-red-600 hover:underline"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Search Bar */}
        <div className="mb-8 flex flex-col sm:flex-row justify-center items-center gap-2">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className={`w-full sm:max-w-xl px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-500 ${themeInput}`}
            placeholder="Search contests by title or description..."
          />
        </div>
        {/* Upcoming Contests */}
        <section className="mb-12">
          <h2 className={`text-3xl font-bold mb-6 ${darkMode ? 'text-blue-200' : 'text-gray-800'}`}>Upcoming Contests</h2>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : filterContests(upcomingContests).length === 0 ? (
            <div className="text-center py-8 text-gray-500">No upcoming contests</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filterContests(upcomingContests).map((contest) => (
                <div key={contest._id} className={`${themeCard} rounded-lg shadow-lg p-4 sm:p-6 hover:shadow-xl transition`}> 
                  <h3 className="text-xl font-bold mb-2">{contest.title}</h3>
                  <p className="mb-4 line-clamp-3">{contest.description}</p>
                  <div className="space-y-2 mb-4">
                    <p className="text-sm"><strong>📅 Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                    <p className="text-sm"><strong>⏰ Time:</strong> {contest.contestTime}</p>
                    <p className="text-sm"><strong>🏆 Prize Pool:</strong> {contest.prizesPool.length > 0 ? contest.prizesPool.map(p => p.prize).join(', ') : 'No prizes'}</p>
                    <p className="text-sm"><strong>Type:</strong> {contest.isPaid ? `💰 Paid (₹${contest.price})` : '🆓 Free'}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => shareContest(contest)}
                      className={`flex-1 bg-gray-200 text-gray-800 px-3 py-2 rounded-md hover:bg-gray-300 font-semibold`}
                    >
                      📤 Share
                    </button>
                    {user ? (
                      (() => {
                        const regInfo = registrationStatuses[contest._id];
                        const status = regInfo?.status;
                        if (hasContestEnded(contest)) {
                          return (
                            <button
                              onClick={() => navigate(`/results/${contest._id}`)}
                              className={`flex-1 ${themeButton} px-3 py-2 rounded-md font-semibold`}
                            >
                              View Results
                            </button>
                          );
                        }
                        if (!status) {
                          return (
                            <button
                              onClick={() => navigate(`/register/${contest._id}`)}
                              className={`flex-1 ${themeButton} px-3 py-2 rounded-md font-semibold`}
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
                              onClick={() => {
                                const regId = regInfo?.registration?._id;
                                if (regId) navigate(`/contest/${contest._id}/${regId}`);
                                else navigate(`/contest/${contest._id}`);
                              }}
                              className={`flex-1 bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 font-semibold`}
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
                      hasContestEnded(contest) ? (
                        <button
                          onClick={() => navigate(`/results/${contest._id}`)}
                          className={`flex-1 ${themeButton} px-3 py-2 rounded-md font-semibold`}
                        >
                          View Results
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/auth?redirect=${encodeURIComponent(`/register/${contest._id}`)}`)}
                          className={`flex-1 ${themeButton} px-3 py-2 rounded-md font-semibold`}
                        >
                          Login to Register
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past Contests */}
        <section>
          <h2 className={`text-3xl font-bold mb-6 ${darkMode ? 'text-blue-200' : 'text-gray-800'}`}>Past Contests</h2>
          {sortedPastContests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No past contests</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filterContests(sortedPastContests).map((contest) => (
                <div key={contest._id} className={`${themeCard} rounded-lg shadow-lg p-4 sm:p-6 hover:shadow-xl transition`}>
                  <h3 className="text-xl font-bold mb-2">{contest.title}</h3>
                  <p className="mb-4 line-clamp-3">{contest.description}</p>
                  <div className="space-y-2 mb-4">
                    <p className="text-sm"><strong>📅 Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                    <p className="text-sm"><strong>⏰ Time:</strong> {contest.contestTime}</p>
                    <p className="text-sm"><strong>🏆 Prize Pool:</strong> {contest.prizesPool.length > 0 ? contest.prizesPool.map(p => p.prize).join(', ') : 'No prizes'}</p>
                    <p className="text-sm"><strong>Type:</strong> {contest.isPaid ? `💰 Paid (₹${contest.price})` : '🆓 Free'}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => shareContest(contest)}
                      className={`flex-1 bg-gray-200 text-gray-800 px-3 py-2 rounded-md hover:bg-gray-300 font-semibold`}
                    >
                      📤 Share
                    </button>
                    <button
                      onClick={() => navigate(`/results/${contest._id}`)}
                      className={`flex-1 ${themeButton} px-3 py-2 rounded-md font-semibold`}
                    >
                      View Results
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
