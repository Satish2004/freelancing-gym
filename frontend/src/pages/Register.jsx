import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/auth/register', formData);
      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      console.error(err);
      alert('Registration failed');
    }
  };

  return (
    <div className="h-screen flex items-center justify-center px-4 bg-gradient-to-br from-dark to-gray-900">
      <div className="max-w-md w-full bg-gray-900 p-8 rounded-2xl border border-gray-800 shadow-2xl">
        <h2 className="text-4xl font-black text-center mb-8 uppercase tracking-tight">Join <span className="text-primary">The Elite</span></h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-400 mb-2 font-medium">Full Name</label>
            <input 
              type="text" 
              autoComplete="name"
              className="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:border-primary text-white transition-colors"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-2 font-medium">Email Address</label>
            <input 
              type="email" 
              autoComplete="email"
              className="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:border-primary text-white transition-colors"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-2 font-medium">Password</label>
            <input 
              type="password" 
              autoComplete="new-password"
              className="w-full px-4 py-3 bg-dark border border-gray-700 rounded-lg focus:outline-none focus:border-primary text-white transition-colors"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          <button type="submit" className="w-full py-4 bg-primary font-bold rounded-lg hover:bg-orange-600 transition-colors shadow-lg shadow-primary/20">
            CREATE ACCOUNT
          </button>
        </form>
        <p className="mt-6 text-center text-gray-500">
          Already a member? <Link to="/login" className="text-primary hover:underline">Log in.</Link>
        </p>
      </div>
    </div>
  );
}
