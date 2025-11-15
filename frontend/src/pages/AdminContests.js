import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contestAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function AdminContests() {
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('adminDarkMode');
    return saved === 'true';
  });
  useEffect(() => {
    localStorage.setItem('adminDarkMode', darkMode);
    document.body.className = darkMode ? 'bg-black' : 'bg-white';
  }, [darkMode]);

  const themeBg = darkMode ? 'bg-black' : 'bg-gray-100';
  const themeCard = darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-800';
  const themeInput = darkMode ? 'bg-gray-800 text-blue-200 border-gray-700' : 'bg-white text-blue-900 border-gray-300';
  const themeButton = darkMode ? 'bg-blue-900 text-white hover:bg-blue-800' : 'bg-blue-600 text-white hover:bg-blue-700';

  const [searchTerm, setSearchTerm] = useState('');
  const [contests, setContests] = useState([]);
  const [upcomingContests, setUpcomingContests] = useState([]);
  const [pastContests, setPastContests] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const response = await contestAPI.getAllContests();
      setContests(response.data);
      // Use hasContestEnded for accurate sectioning
      const hasContestEnded = (contest) => {
        try {
          const now = new Date();
          const start = new Date(contest.contestDate);
          if (contest.contestTime) {
            const [hh, mm] = contest.contestTime.split(':').map((s) => parseInt(s, 10));
            if (!isNaN(hh)) start.setHours(hh);
            if (!isNaN(mm)) start.setMinutes(mm);
            start.setSeconds(0);
            start.setMilliseconds(0);
          }
          let end = new Date(start);
          if (contest.duration && !isNaN(contest.duration)) {
            end = new Date(start.getTime() + contest.duration * 60 * 1000);
          }
          return now > end;
        } catch (e) {
          return false;
        }
      };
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
      <nav className={`${darkMode ? 'bg-gray-900 text-white' : 'bg-blue-600 text-white'} p-4 sm:p-2 shadow-lg`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <h1 className={`text-2xl sm:text-3xl font-bold ${darkMode ? 'text-blue-300' : ''} mb-2 sm:mb-0`}>All Contests</h1>
          <div className="flex flex-wrap gap-2 sm:gap-4 w-full sm:w-auto">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className={`w-full sm:w-auto px-3 py-2 rounded-md font-semibold border ${darkMode ? 'border-blue-400 text-blue-300 bg-gray-800' : 'border-blue-600 text-blue-600 bg-white'} mr-2`}
            >
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button onClick={() => navigate('/admin/dashboard')} className="w-full sm:w-auto bg-blue-700 px-4 py-2 rounded-md hover:bg-blue-800">
              Approvals
            </button>
            <button onClick={() => navigate('/admin/create-contest')} className="w-full sm:w-auto bg-green-500 px-4 py-2 rounded-md hover:bg-green-600">
              + Create Contest
            </button>
            <button onClick={() => { logout(); navigate('/admin/login'); }} className="w-full sm:w-auto bg-red-500 px-4 py-2 rounded-md hover:bg-red-600">
              Logout
            </button>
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
                    <p className="text-sm"><strong>Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                    <p className="text-sm"><strong>Time:</strong> {contest.contestTime}</p>
                    <p className="text-sm"><strong>Duration:</strong> {contest.duration} mins</p>
                    <p className="text-sm"><strong>Questions:</strong> {contest.totalQuestions}</p>
                    <p className="text-sm"><strong>Type:</strong> {contest.isPaid ? `Paid (₹${contest.price})` : 'Free'}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className={`text-white px-3 py-1 rounded-md text-sm font-semibold ${getStatusColor(contest.status)}`}>
                      {contest.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => navigate(`/admin/contests/${contest._id}`)}
                      className={`flex-1 ${themeButton} px-3 py-1 rounded-md text-sm font-semibold`}
                    >
                      View Details
                    </button>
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
                    <p className="text-sm"><strong>Date:</strong> {new Date(contest.contestDate).toLocaleDateString()}</p>
                    <p className="text-sm"><strong>Time:</strong> {contest.contestTime}</p>
                    <p className="text-sm"><strong>Duration:</strong> {contest.duration} mins</p>
                    <p className="text-sm"><strong>Questions:</strong> {contest.totalQuestions}</p>
                    <p className="text-sm"><strong>Type:</strong> {contest.isPaid ? `Paid (₹${contest.price})` : 'Free'}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className={`text-white px-3 py-1 rounded-md text-sm font-semibold ${getStatusColor(contest.status)}`}>
                      {contest.status.toUpperCase()}
                    </span>
                    <button
                      onClick={() => navigate(`/results/${contest._id}`)}
                      className={`flex-1 ${themeButton} px-3 py-1 rounded-md text-sm font-semibold`}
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
