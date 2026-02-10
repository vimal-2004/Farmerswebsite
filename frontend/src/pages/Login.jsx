import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Wheat, ArrowRight } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-soil-dark via-earth-brown to-soil-dark relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-30"></div>
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-harvest-gold/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-sunset-orange/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-harvest-gold/10 rounded-full"></div>
        
        <div className="relative z-10 flex flex-col justify-center px-12 text-wheat-cream">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-harvest-gold to-sunset-orange backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-xl">
              <Wheat size={28} />
            </div>
            <div>
              <span className="text-2xl font-bold font-display">FarmConnect</span>
              <span className="block text-[10px] text-wheat-cream/50 uppercase tracking-widest">Harvest Marketplace</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight font-display">
            Welcome Back to Your<br /><span className="text-harvest-gold">Agricultural Journey</span>
          </h1>
          <p className="text-lg text-wheat-cream/70 mb-8">
            Connect with buyers, get fair prices, and grow your farming business.
          </p>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 bg-harvest-gold/20 backdrop-blur-sm px-4 py-2.5 rounded-full border border-harvest-gold/30">
              <span className="w-2 h-2 bg-harvest-gold rounded-full animate-pulse"></span>
              5,000+ Farmers
            </div>
            <div className="flex items-center gap-2 bg-leaf-green/20 backdrop-blur-sm px-4 py-2.5 rounded-full border border-leaf-green/30">
              <span className="w-2 h-2 bg-leaf-green rounded-full animate-pulse"></span>
              10,000+ Buyers
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center bg-wheat-cream py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full animate-fade-in-up">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-harvest-gold/10 p-8">
            <div className="text-center mb-8">
              <div className="lg:hidden flex justify-center mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-harvest-gold to-sunset-orange rounded-2xl flex items-center justify-center shadow-lg">
                  <Wheat className="text-white" size={28} />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-soil-dark font-display">Sign In</h2>
              <p className="mt-2 text-earth-brown/60">Access your account</p>
            </div>

            {error && (
              <div className="mb-6 bg-terracotta/10 border border-terracotta/30 text-terracotta px-4 py-3 rounded-xl text-sm animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="input-label">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="input-field pl-12"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="input-label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field pl-12"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center py-3.5 text-base group"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={20} className="ml-2 group-hover:translate-x-2 transition-transform duration-300" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-harvest-gold/20"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white/80 text-earth-brown/60">New to FarmConnect?</span>
                </div>
              </div>
              
              <Link 
                to="/register" 
                className="mt-4 w-full btn-secondary flex items-center justify-center py-3.5"
              >
                Create an Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
