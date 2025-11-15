import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function AuthPage() {
  const [tab, setTab] = useState('user-login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const query = useQuery();
  const redirect = query.get('redirect') || '/';
  const { login } = useAuth();

  // form state shared
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const submitUserSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await authAPI.userSignup({ name, email, password });
      login(resp.data.token, resp.data.user);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const submitUserLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await authAPI.userLogin({ email, password });
      login(resp.data.token, resp.data.user);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const submitAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await authAPI.adminLogin({ email, password });
      login(resp.data.token, resp.data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Admin login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-6">
        <div className="flex gap-2 mb-4">
          <button onClick={() => setTab('user-login')} className={`flex-1 py-2 ${tab === 'user-login' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>User Login</button>
          <button onClick={() => setTab('user-signup')} className={`flex-1 py-2 ${tab === 'user-signup' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>User Signup</button>
          <button onClick={() => setTab('admin-login')} className={`flex-1 py-2 ${tab === 'admin-login' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>Admin Login</button>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        {tab === 'user-signup' && (
          <form onSubmit={submitUserSignup} className="space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required className="w-full px-3 py-2 border rounded" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full px-3 py-2 border rounded" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full px-3 py-2 border rounded" />
            <button disabled={loading} type="submit" className="w-full bg-blue-600 text-white py-2 rounded">{loading ? 'Signing up...' : 'Signup'}</button>
          </form>
        )}

        {tab === 'user-login' && (
          <form onSubmit={submitUserLogin} className="space-y-4">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required className="w-full px-3 py-2 border rounded" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full px-3 py-2 border rounded" />
            <button disabled={loading} type="submit" className="w-full bg-blue-600 text-white py-2 rounded">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
        )}

        {tab === 'admin-login' && (
          <form onSubmit={submitAdminLogin} className="space-y-4">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" type="email" required className="w-full px-3 py-2 border rounded" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required className="w-full px-3 py-2 border rounded" />
            <button disabled={loading} type="submit" className="w-full bg-blue-600 text-white py-2 rounded">{loading ? 'Logging in...' : 'Admin Login'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
