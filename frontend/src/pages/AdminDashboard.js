import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { registrationAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    fetchRegistrations();
  }, [filter]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const response = await registrationAPI.getRegistrations({ status: filter });
      setRegistrations(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (registrationId) => {
    try {
      console.log('Approving registration:', registrationId);
      await registrationAPI.approveRegistration(registrationId);
      console.log('Approval successful');
      setRegistrations(registrations.filter((r) => r._id !== registrationId));
    } catch (error) {
      console.error('Error approving registration:', error.message, error.response?.data);
      alert('Failed to approve: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleReject = async (registrationId) => {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      try {
        console.log('Rejecting registration:', registrationId, 'reason:', reason);
        await registrationAPI.rejectRegistration(registrationId, reason);
        console.log('Rejection successful');
        setRegistrations(registrations.filter((r) => r._id !== registrationId));
      } catch (error) {
        console.error('Error rejecting registration:', error.message, error.response?.data);
        alert('Failed to reject: ' + (error.response?.data?.error || error.message));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-4">
            <button onClick={() => navigate('/admin/create-contest')} className="bg-green-500 px-4 py-2 rounded-md hover:bg-green-600">
              + Create Contest
            </button>
            <button onClick={() => navigate('/admin/contests')} className="bg-blue-700 px-4 py-2 rounded-md hover:bg-blue-800">
              View Contests
            </button>
            <button
              onClick={() => {
                // Find first contestId from registrations, fallback to contests page
                const firstContestId = registrations[0]?.contestId?._id;
                if (firstContestId) {
                  navigate(`/admin/answers/${firstContestId}`);
                } else {
                  navigate('/admin/contests');
                }
              }}
              className="bg-purple-600 px-4 py-2 rounded-md hover:bg-purple-700"
            >
              Manual Grading & Finalize Results
            </button>
            <button onClick={() => { logout(); navigate('/admin/login'); }} className="bg-red-500 px-4 py-2 rounded-md hover:bg-red-600">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Registration Approvals</h2>

          <div className="mb-6 flex gap-4">
            {['pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-6 py-2 rounded-md font-semibold capitalize ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : registrations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No {filter} registrations</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">College</th>
                    <th className="px-4 py-3 text-left">Contest</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((reg) => (
                    <tr key={reg._id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{reg.name}</td>
                      <td className="px-4 py-3">{reg.email}</td>
                      <td className="px-4 py-3">{reg.college}</td>
                      <td className="px-4 py-3">{reg.contestId?.title}</td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-md text-white font-semibold capitalize ${
                          reg.status === 'pending' ? 'bg-yellow-500' :
                          reg.status === 'approved' ? 'bg-green-500' :
                          'bg-red-500'
                        }`}>
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center flex gap-2 justify-center">
                        {reg.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(reg._id)}
                              className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-sm"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(reg._id)}
                              className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 text-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {reg.paymentProof && (
                          <a href={reg.paymentProof} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                            View Receipt
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
