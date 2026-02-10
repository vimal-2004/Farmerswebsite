import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Menu, X, User, ShoppingCart, BarChart3, Package, LogOut, Bell, TrendingUp, History, ChevronDown, Wheat } from 'lucide-react';
import LanguageSelector from './LanguageSelector';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  const NavLink = ({ to, children, icon: Icon }) => (
    <Link
      to={to}
      className={`relative px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2
                ${isActive(to) 
                  ? 'text-harvest-gold bg-harvest-gold/10 shadow-sm' 
                  : 'text-earth-brown/70 hover:text-harvest-gold hover:bg-harvest-gold/5'}`}
    >
      {Icon && <Icon size={18} />}
      {children}
      {isActive(to) && (
        <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-harvest-gold to-sunset-orange rounded-full"></span>
      )}
    </Link>
  );

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled 
        ? 'bg-white/90 backdrop-blur-xl shadow-[0_4px_30px_rgba(212,168,75,0.1)] border-b border-harvest-gold/10' 
        : 'bg-wheat-cream/80 backdrop-blur-md'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18 py-3">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 bg-gradient-to-br from-harvest-gold via-sunset-orange to-terracotta rounded-2xl flex items-center justify-center 
                            shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105 group-hover:-rotate-3">
                <Wheat className="text-white" size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold bg-gradient-to-r from-harvest-gold via-sunset-orange to-terracotta bg-clip-text text-transparent font-display">
                  FarmConnect
                </span>
                <span className="text-[10px] text-earth-brown/50 tracking-widest uppercase -mt-0.5">Harvest Marketplace</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <NavLink to="/marketplace">{t('marketplace')}</NavLink>
            
            {user ? (
              <>
                <NavLink to="/dashboard">{t('dashboard')}</NavLink>
                
                {user.role === 'farmer' && (
                  <>
                    <NavLink to="/my-products" icon={Package}>{t('myProducts')}</NavLink>
                    <Link to="/create-product" className="btn-primary text-sm ml-2 flex items-center gap-2">
                      <span className="text-lg">+</span>
                      {t('listProduct')}
                    </Link>
                    <NavLink to="/sales-history" icon={History}>{t('sales') || 'Sales'}</NavLink>
                    <NavLink to="/alerts" icon={Bell}>{t('alerts') || 'Alerts'}</NavLink>
                  </>
                )}

                <NavLink to="/demand-analytics" icon={TrendingUp}>{t('analytics') || 'Analytics'}</NavLink>

                {user.role === 'admin' && (
                  <NavLink to="/admin">{t('adminPanel') || 'Admin'}</NavLink>
                )}
                
                <NavLink to="/orders">{t('orders')}</NavLink>
                
                <div className="pl-3 border-l border-harvest-gold/20 ml-3">
                  <LanguageSelector />
                </div>
                
                <div className="relative ml-2">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                  >
                    <div className="w-9 h-9 bg-gradient-to-br from-harvest-gold to-sunset-orange rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden lg:block">{user.name?.split(' ')[0]}</span>
                    <ChevronDown size={16} className={`transition-transform duration-300 text-harvest-gold ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {profileOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-harvest-gold/20 py-2 z-50 animate-fade-in overflow-hidden">
                      <div className="px-4 py-4 border-b border-harvest-gold/10 bg-gradient-to-r from-harvest-gold/5 to-transparent">
                        <p className="font-bold text-soil-dark font-display">{user.name}</p>
                        <p className="text-sm text-earth-brown/60">{user.email}</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-gradient-to-r from-harvest-gold/20 to-sunset-orange/20 text-harvest-gold-dark text-xs rounded-full capitalize font-semibold border border-harvest-gold/20">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                        onClick={() => setProfileOpen(false)}
                      >
                        <User size={18} className="text-harvest-gold" />
                        {t('profile')}
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setProfileOpen(false);
                        }}
                        className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-terracotta hover:bg-terracotta/10 transition-all duration-300"
                      >
                        <LogOut size={18} />
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="pl-3 border-l border-harvest-gold/20 ml-3">
                  <LanguageSelector />
                </div>
                <Link to="/login" className="text-earth-brown/70 hover:text-harvest-gold px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-harvest-gold/5">
                  {t('login')}
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  {t('register')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSelector />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 rounded-xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-harvest-gold/10 animate-fade-in-down shadow-xl">
          <div className="px-4 pt-4 pb-6 space-y-2">
            <Link 
              to="/marketplace" 
              className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
              onClick={() => setIsOpen(false)}
            >
              <ShoppingCart size={20} className="text-harvest-gold" />
              {t('marketplace')}
            </Link>
            
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                  onClick={() => setIsOpen(false)}
                >
                  <BarChart3 size={20} className="text-harvest-gold" />
                  {t('dashboard')}
                </Link>
                
                {user.role === 'farmer' && (
                  <>
                    <Link 
                      to="/my-products" 
                      className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                      onClick={() => setIsOpen(false)}
                    >
                      <Package size={20} className="text-harvest-gold" />
                      {t('myProducts')}
                    </Link>
                    <Link 
                      to="/create-product" 
                      className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-harvest-gold/20 to-sunset-orange/20 text-harvest-gold-dark font-semibold border border-harvest-gold/20"
                      onClick={() => setIsOpen(false)}
                    >
                      <span className="text-xl">+</span>
                      {t('listProduct')}
                    </Link>
                  </>
                )}
                
                <Link 
                  to="/orders" 
                  className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                  onClick={() => setIsOpen(false)}
                >
                  {t('orders')}
                </Link>
                <Link 
                  to="/profile" 
                  className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300"
                  onClick={() => setIsOpen(false)}
                >
                  <User size={20} className="text-harvest-gold" />
                  {t('profile')}
                </Link>
                <div className="pt-2 mt-2 border-t border-harvest-gold/10">
                  <button 
                    onClick={() => { logout(); setIsOpen(false); }} 
                    className="flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl text-terracotta hover:bg-terracotta/10 transition-all duration-300"
                  >
                    <LogOut size={20} />
                    {t('logout')}
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-2 space-y-2">
                <Link 
                  to="/login" 
                  className="flex items-center justify-center px-4 py-3.5 rounded-2xl text-earth-brown hover:bg-harvest-gold/10 transition-all duration-300 font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  {t('login')}
                </Link>
                <Link 
                  to="/register" 
                  className="flex items-center justify-center px-4 py-3.5 rounded-2xl bg-gradient-to-r from-harvest-gold to-sunset-orange text-white font-semibold shadow-lg"
                  onClick={() => setIsOpen(false)}
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
