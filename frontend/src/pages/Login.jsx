import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    } else {
      alert('Login failed');
    }
  };

  return (
    <div className="h-screen flex items-center justify-center px-4 bg-gradient-to-br from-dark to-gray-900">
      <div className="max-w-md w-full bg-gray-900 p-8 rounded-2xl border border-gray-800 shadow-2xl">
        <h2 className="text-4xl font-black text-center mb-8 uppercase tracking-tight"><span className="text-primary">Member</span> Login</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-400 mb-2 font-medium">Email Address</label>
            <input 
              type="email" 
              autoComplete="email"
              className="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:border-primary text-white transition-colors"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-2 font-medium">Password</label>
            <input 
              type="password" 
              autoComplete="current-password"
              className="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:border-primary text-white transition-colors"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full py-4 bg-primary font-bold rounded-lg hover:bg-orange-600 transition-colors shadow-lg shadow-primary/20">
            ENTER THE ARENA
          </button>
        </form>
        <p className="mt-6 text-center text-gray-500">
          Not a member yet? <Link to="/register" className="text-primary hover:underline">Join us.</Link>
        </p>
      </div>
    </div>
  );
}
