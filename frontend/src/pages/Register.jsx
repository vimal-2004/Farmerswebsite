import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, Phone, User, Tractor, Building2, Eye, EyeOff, Check, Wheat, Shield, Users, ArrowRight, Sun, Sprout } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'buyer',
    phone: '',
    farmName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
      };

      if (formData.role === 'farmer' && formData.farmName) {
        userData.farmDetails = { farmName: formData.farmName };
      }

      await register(userData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    const password = formData.password;
    if (password.length === 0) return { strength: 0, label: '' };
    if (password.length < 6) return { strength: 25, label: 'Weak', color: 'bg-terracotta' };
    if (password.length < 8) return { strength: 50, label: 'Fair', color: 'bg-sunset-orange' };
    if (password.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)) return { strength: 100, label: 'Strong', color: 'bg-leaf-green' };
    return { strength: 75, label: 'Good', color: 'bg-harvest-gold' };
  };

  const { strength, label, color } = passwordStrength();

  const benefits = [
    { icon: Sprout, title: 'Fresh Products', desc: 'Direct from farm to your table' },
    { icon: Shield, title: 'Secure Trading', desc: 'Safe and verified transactions' },
    { icon: Users, title: 'Community', desc: 'Join thousands of farmers & buyers' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Harvest Theme */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-earth-brown via-soil-dark to-earth-brown relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
        
        {/* Decorative Elements */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-20 left-10 w-64 h-64 bg-harvest-gold/30 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-40 right-10 w-80 h-80 bg-sunset-orange/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-leaf-green/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Wheat Pattern Overlay */}
        <div className="absolute top-10 right-10 opacity-10">
          <Wheat className="h-64 w-64 text-harvest-gold" />
        </div>
        <div className="absolute bottom-20 left-10 opacity-10 rotate-45">
          <Sun className="h-40 w-40 text-sunset-orange" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-harvest-gold/20 backdrop-blur-sm rounded-2xl border border-harvest-gold/30">
                <Wheat className="h-10 w-10 text-harvest-gold" />
              </div>
              <div>
                <span className="text-3xl font-bold font-display">Harvest Market</span>
                <p className="text-harvest-gold/80 text-sm">Farm Fresh, Always</p>
              </div>
            </div>

            <h1 className="text-4xl font-bold font-display mb-6 leading-tight">
              Join India's Largest<br />
              <span className="text-harvest-gold">Agricultural Network</span>
            </h1>

            <p className="text-xl text-wheat-cream/90 mb-12 leading-relaxed">
              Connect with thousands of farmers and buyers. Start selling or buying fresh produce today.
            </p>

            {/* Benefits */}
            <div className="space-y-6">
              {benefits.map((benefit, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-4 animate-fade-in-up"
                  style={{ animationDelay: `${0.2 + index * 0.1}s` }}
                >
                  <div className="p-3 bg-harvest-gold/20 backdrop-blur-sm rounded-xl border border-harvest-gold/30">
                    <benefit.icon className="h-6 w-6 text-harvest-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-wheat-cream">{benefit.title}</h3>
                    <p className="text-wheat-cream/70 text-sm">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
              <div className="text-center p-4 rounded-xl bg-harvest-gold/10 border border-harvest-gold/20">
                <p className="text-3xl font-bold text-harvest-gold font-display">50K+</p>
                <p className="text-wheat-cream/70 text-sm">Active Farmers</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-leaf-green/10 border border-leaf-green/20">
                <p className="text-3xl font-bold text-leaf-green font-display">200K+</p>
                <p className="text-wheat-cream/70 text-sm">Happy Buyers</p>
              </div>
              <div className="text-center p-4 rounded-xl bg-sunset-orange/10 border border-sunset-orange/20">
                <p className="text-3xl font-bold text-sunset-orange font-display">500+</p>
                <p className="text-wheat-cream/70 text-sm">Districts</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gradient-to-br from-wheat-cream to-harvest-gold/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full animate-fade-in">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="p-2 bg-gradient-to-r from-harvest-gold to-sunset-orange rounded-xl">
                <Wheat className="h-8 w-8 text-white" />
              </div>
              <span className="text-2xl font-bold font-display bg-gradient-to-r from-earth-brown to-harvest-gold-dark bg-clip-text text-transparent">
                Harvest Market
              </span>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-harvest-gold/20">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-soil-dark font-display">Create Account</h2>
              <p className="mt-2 text-earth-brown/70">Join our farming community today</p>
            </div>

            {error && (
              <div className="mb-6 bg-terracotta/10 border border-terracotta/30 text-terracotta px-4 py-3 rounded-xl flex items-center gap-3 animate-shake">
                <div className="p-1 bg-terracotta/20 rounded-full">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role Selection */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'buyer' })}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 ${
                    formData.role === 'buyer'
                      ? 'border-harvest-gold bg-harvest-gold/10 text-harvest-gold-dark'
                      : 'border-earth-brown/20 hover:border-harvest-gold/50 text-earth-brown/60'
                  }`}
                >
                  <Building2 size={24} />
                  <span className="font-medium">I'm a Buyer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'farmer' })}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 ${
                    formData.role === 'farmer'
                      ? 'border-leaf-green bg-leaf-green/10 text-leaf-green'
                      : 'border-earth-brown/20 hover:border-leaf-green/50 text-earth-brown/60'
                  }`}
                >
                  <Tractor size={24} />
                  <span className="font-medium">I'm a Farmer</span>
                </button>
              </div>

              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-earth-brown mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-earth-brown/10 rounded-xl bg-white/70 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold transition-all duration-300 placeholder:text-earth-brown/40"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-earth-brown mb-2">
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
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-earth-brown/10 rounded-xl bg-white/70 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold transition-all duration-300 placeholder:text-earth-brown/40"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-earth-brown mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-earth-brown/10 rounded-xl bg-white/70 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold transition-all duration-300 placeholder:text-earth-brown/40"
                    placeholder="+91 Enter your phone"
                  />
                </div>
              </div>

              {/* Farm Name - Conditional */}
              {formData.role === 'farmer' && (
                <div className="animate-fade-in-up">
                  <label htmlFor="farmName" className="block text-sm font-semibold text-earth-brown mb-2">
                    Farm Name
                  </label>
                  <div className="relative">
                    <Tractor className="absolute left-4 top-1/2 transform -translate-y-1/2 text-leaf-green" size={20} />
                    <input
                      id="farmName"
                      name="farmName"
                      type="text"
                      value={formData.farmName}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-earth-brown/10 rounded-xl bg-white/70 focus:ring-2 focus:ring-leaf-green/30 focus:border-leaf-green transition-all duration-300 placeholder:text-earth-brown/40"
                      placeholder="Enter your farm name"
                    />
                  </div>
                </div>
              )}

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-earth-brown mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-12 pr-12 py-3.5 border-2 border-earth-brown/10 rounded-xl bg-white/70 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold transition-all duration-300 placeholder:text-earth-brown/40"
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-earth-brown/40 hover:text-earth-brown transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {/* Password Strength */}
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-earth-brown/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${color} transition-all duration-300`}
                          style={{ width: `${strength}%` }}
                        ></div>
                      </div>
                      <span className={`text-xs font-medium ${color?.replace('bg-', 'text-')}`}>{label}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-earth-brown mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-harvest-gold" size={20} />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-12 py-3.5 border-2 rounded-xl bg-white/70 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold transition-all duration-300 placeholder:text-earth-brown/40 ${
                      formData.confirmPassword && formData.password !== formData.confirmPassword
                        ? 'border-terracotta/50 bg-terracotta/5'
                        : formData.confirmPassword && formData.password === formData.confirmPassword
                        ? 'border-leaf-green/50 bg-leaf-green/5'
                        : 'border-earth-brown/10'
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-earth-brown/40 hover:text-earth-brown transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                  {formData.confirmPassword && formData.password === formData.confirmPassword && (
                    <Check className="absolute right-12 top-1/2 transform -translate-y-1/2 text-leaf-green" size={20} />
                  )}
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  required
                  className="mt-1 h-4 w-4 text-harvest-gold focus:ring-harvest-gold/30 border-earth-brown/30 rounded"
                />
                <span className="text-sm text-earth-brown/70">
                  I agree to the{' '}
                  <a href="#" className="text-harvest-gold-dark hover:text-harvest-gold font-medium transition-colors">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className="text-harvest-gold-dark hover:text-harvest-gold font-medium transition-colors">Privacy Policy</a>
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-harvest-gold to-sunset-orange text-white py-4 px-6 rounded-xl font-semibold hover:from-harvest-gold-dark hover:to-terracotta focus:ring-4 focus:ring-harvest-gold/30 transition-all duration-500 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={20} />
                    <span>Create Account</span>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-earth-brown/70">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-harvest-gold-dark hover:text-harvest-gold transition-colors">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
