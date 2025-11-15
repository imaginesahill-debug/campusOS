import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { registrationAPI, contestAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function RegisterContest() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    college: '',
    phone: '',
  });
  const [paymentProof, setPaymentProof] = useState(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [contest, setContest] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      // redirect to login/signup with return url
      navigate(`/auth?redirect=${encodeURIComponent(`/register/${contestId}`)}`);
    }
  }, [user, navigate, contestId]);

  useEffect(() => {
    const fetchContest = async () => {
      try {
        const response = await contestAPI.getContestDetails(contestId);
        setContest(response.data.contest);
      } catch (err) {
        console.error('Error fetching contest:', err);
      }
    };
    fetchContest();
  }, [contestId]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = new FormData();
      data.append('contestId', contestId);
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('college', formData.college);
      data.append('phone', formData.phone);

      if (paymentProof) {
        data.append('paymentReceipt', paymentProof);
      }

      const response = await registrationAPI.registerForContest(data);
      alert('Registration submitted! Awaiting admin approval.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Register for Contest</h1>

        {contest && contest.qrCodeUrl && (
          <div className="mb-6 text-center">
            <p className="text-gray-600 font-semibold mb-2">Payment QR Code:</p>
            <img src={contest.qrCodeUrl} alt="Payment QR Code" className="w-32 h-32 mx-auto border-2 border-blue-500 rounded-lg" />
          </div>
        )}

        {error && <div className="bg-red-100 text-red-700 p-4 rounded mb-6">{error}</div>}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">College *</label>
            <input
              type="text"
              name="college"
              value={formData.college}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Phone *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Payment Receipt</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPaymentProof(e.target.files[0])}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowQRScanner(!showQRScanner)}
            className="w-full bg-purple-600 text-white py-2 rounded-md hover:bg-purple-700 font-semibold"
          >
            {showQRScanner ? 'Close QR Scanner' : 'Scan QR Code'}
          </button>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <button
          onClick={() => navigate('/')}
          className="w-full mt-4 bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500 font-semibold"
        >
          Back
        </button>
      </div>

      {showQRScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Scan QR Code</h3>
            <div id="qr-scanner" className="w-full"></div>
            <button
              onClick={() => setShowQRScanner(false)}
              className="w-full mt-4 bg-red-600 text-white py-2 rounded-md hover:bg-red-700 font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
