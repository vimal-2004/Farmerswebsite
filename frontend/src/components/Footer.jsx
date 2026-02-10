import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Wheat, ArrowRight, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-soil-dark via-earth-brown to-soil-dark text-wheat-cream mt-auto relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-harvest-gold/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-sunset-orange/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-harvest-gold/5 rounded-full"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* About Section */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4 group">
              <div className="w-12 h-12 bg-gradient-to-br from-harvest-gold via-sunset-orange to-terracotta rounded-2xl flex items-center justify-center 
                            shadow-lg group-hover:scale-105 transition-all duration-300 group-hover:-rotate-3">
                <Wheat className="text-white" size={24} />
              </div>
              <div>
                <span className="text-xl font-bold font-display">FarmConnect</span>
                <span className="block text-[10px] text-wheat-cream/50 uppercase tracking-widest -mt-0.5">Harvest Marketplace</span>
              </div>
            </Link>
            <p className="text-wheat-cream/60 text-sm leading-relaxed mb-6">
              Connecting farmers directly with buyers for fair and transparent agricultural trade. Empowering the farming community with AI and technology.
            </p>
            <div className="flex items-center gap-3">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a 
                  key={i}
                  href="#" 
                  className="w-10 h-10 bg-wheat-cream/10 hover:bg-gradient-to-br hover:from-harvest-gold hover:to-sunset-orange rounded-xl flex items-center justify-center 
                           transition-all duration-500 hover:scale-110 hover:shadow-lg"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-5 flex items-center gap-2 font-display">
              <span className="w-10 h-0.5 bg-gradient-to-r from-harvest-gold to-sunset-orange rounded-full"></span>
              Quick Links
            </h4>
            <ul className="space-y-3">
              {[
                { to: '/marketplace', label: 'Marketplace' },
                { to: '/demand-analytics', label: 'Demand Analytics' },
                { to: '/register', label: 'Get Started' },
                { to: '/login', label: 'Sign In' },
              ].map((link, i) => (
                <li key={i}>
                  <Link 
                    to={link.to} 
                    className="text-wheat-cream/60 hover:text-harvest-gold text-sm flex items-center gap-2 group transition-all duration-300"
                  >
                    <ArrowRight size={14} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-harvest-gold" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-lg font-semibold mb-5 flex items-center gap-2 font-display">
              <span className="w-10 h-0.5 bg-gradient-to-r from-harvest-gold to-sunset-orange rounded-full"></span>
              Support
            </h4>
            <ul className="space-y-3">
              {['Help Center', 'FAQs', 'Privacy Policy', 'Terms of Service'].map((item, i) => (
                <li key={i}>
                  <a 
                    href="#" 
                    className="text-wheat-cream/60 hover:text-harvest-gold text-sm flex items-center gap-2 group transition-all duration-300"
                  >
                    <ArrowRight size={14} className="opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-harvest-gold" />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-5 flex items-center gap-2 font-display">
              <span className="w-10 h-0.5 bg-gradient-to-r from-harvest-gold to-sunset-orange rounded-full"></span>
              Contact Us
            </h4>
            <ul className="space-y-4 text-sm text-wheat-cream/60">
              <li className="flex items-start gap-3 group">
                <div className="w-9 h-9 bg-wheat-cream/10 group-hover:bg-gradient-to-br group-hover:from-harvest-gold group-hover:to-sunset-orange rounded-xl flex items-center justify-center shrink-0 transition-all duration-500">
                  <Mail size={14} />
                </div>
                <span className="pt-1.5 group-hover:text-wheat-cream transition-colors">support@farmconnect.com</span>
              </li>
              <li className="flex items-start gap-3 group">
                <div className="w-9 h-9 bg-wheat-cream/10 group-hover:bg-gradient-to-br group-hover:from-harvest-gold group-hover:to-sunset-orange rounded-xl flex items-center justify-center shrink-0 transition-all duration-500">
                  <Phone size={14} />
                </div>
                <span className="pt-1.5 group-hover:text-wheat-cream transition-colors">+91 1800-123-4567</span>
              </li>
              <li className="flex items-start gap-3 group">
                <div className="w-9 h-9 bg-wheat-cream/10 group-hover:bg-gradient-to-br group-hover:from-harvest-gold group-hover:to-sunset-orange rounded-xl flex items-center justify-center shrink-0 transition-all duration-500">
                  <MapPin size={14} />
                </div>
                <span className="pt-1.5 group-hover:text-wheat-cream transition-colors">Agriculture Hub, New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-wheat-cream/10 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-wheat-cream/40">
              © 2025 FarmConnect. All rights reserved.
            </p>
            <p className="text-sm text-wheat-cream/40 flex items-center gap-1">
              Made with <Heart size={14} className="text-terracotta fill-terracotta animate-heartbeat" /> for Indian Farmers
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
