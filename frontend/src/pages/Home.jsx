import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Shield, Users, Wheat, BarChart3, Truck, Star, ChevronRight, Sparkles, Sun, CloudSun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AnimatedCounter = ({ end, duration = 2000, suffix = '' }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let startTime;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [end, duration]);
  
  return <span>{count.toLocaleString()}{suffix}</span>;
};

const Home = () => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="overflow-hidden bg-wheat-cream">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center">
        {/* Farm Background Image */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Warm harvest overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-soil-dark/95 via-earth-brown/85 to-soil-dark/70"></div>
          {/* Golden tint overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-harvest-gold/20 to-sunset-orange/10"></div>
        </div>

        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden z-[1]">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-harvest-gold/30 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-sunset-orange/20 rounded-full blur-3xl animate-pulse-slow animate-delay-300"></div>
          <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-leaf-green/15 rounded-full blur-2xl animate-float"></div>
          {/* Floating wheat icons */}
          <Wheat className="absolute top-20 right-20 text-harvest-gold/30 animate-sway" size={60} />
          <Sun className="absolute bottom-40 right-40 text-sunset-orange/20 animate-spin-slow" size={80} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`text-white transition-all duration-1000 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
              <div className="inline-flex items-center gap-2 bg-harvest-gold/20 backdrop-blur-md border border-harvest-gold/30 px-5 py-2.5 rounded-full mb-6 animate-bounce-in">
                <Sparkles size={18} className="text-harvest-gold" />
                <span className="text-sm font-medium text-wheat-cream">{t('heroTagline')}</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight font-display">
                {t('heroTitle1')} <span className="text-harvest-gold drop-shadow-lg">{t('heroTitleFarmers')}</span> {t('heroTitleWith')} <span className="text-leaf-green-light">{t('heroTitleBuyers')}</span>
              </h1>
              
              <p className="text-lg md:text-xl mb-8 text-wheat-cream/80 leading-relaxed max-w-xl">
                {t('heroDescription')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/marketplace"
                  className="group bg-gradient-to-r from-harvest-gold via-sunset-orange to-terracotta text-white px-8 py-4 rounded-2xl font-bold 
                           hover:shadow-[0_20px_60px_-15px_rgba(212,168,75,0.5)] transition-all duration-500 inline-flex items-center 
                           justify-center shadow-xl hover:scale-105 active:scale-95"
                >
                  {t('browseMarketplace')}
                  <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform duration-300" size={20} />
                </Link>
                <Link
                  to="/register"
                  className="bg-white/10 backdrop-blur-md border-2 border-wheat-cream/30 text-wheat-cream px-8 py-4 rounded-2xl font-bold 
                           hover:bg-white/20 hover:border-harvest-gold/50 transition-all duration-500
                           hover:scale-105 active:scale-95"
                >
                  {t('getStartedFree')}
                </Link>
              </div>
              
              <div className="mt-10 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className="w-11 h-11 rounded-xl bg-gradient-to-br from-harvest-gold to-sunset-orange border-2 border-wheat-cream flex items-center justify-center text-xs font-bold text-white shadow-lg transform hover:scale-110 transition-transform">
                      {i}K
                    </div>
                  ))}
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-wheat-cream">5,000+ {t('farmersCount')}</p>
                  <p className="text-wheat-cream/60">{t('alreadyGrowing')}</p>
                </div>
              </div>
            </div>
            
            <div className={`hidden lg:block transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-harvest-gold/30 to-sunset-orange/20 rounded-[2rem] blur-2xl"></div>
                <div className="relative bg-white/10 backdrop-blur-xl border border-harvest-gold/30 rounded-[2rem] p-8 animate-float">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 shadow-xl animate-fade-in-up border border-harvest-gold/10">
                      <TrendingUp className="text-harvest-gold mb-2" size={28} />
                      <p className="text-2xl font-bold text-soil-dark">+45%</p>
                      <p className="text-sm text-earth-brown/60">{t('higherReturns')}</p>
                    </div>
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg animate-fade-in-up animate-delay-100 border border-harvest-gold/10">
                      <Users className="text-leaf-green mb-2" size={28} />
                      <p className="text-2xl font-bold text-soil-dark">10K+</p>
                      <p className="text-sm text-earth-brown/60">{t('activeBuyers')}</p>
                    </div>
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg animate-fade-in-up animate-delay-200 border border-harvest-gold/10">
                      <Truck className="text-sunset-orange mb-2" size={28} />
                      <p className="text-2xl font-bold text-soil-dark">24hr</p>
                      <p className="text-sm text-earth-brown/60">{t('fastDelivery')}</p>
                    </div>
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg animate-fade-in-up animate-delay-300 border border-harvest-gold/10">
                      <Star className="text-terracotta mb-2" size={28} />
                      <p className="text-2xl font-bold text-soil-dark">4.9</p>
                      <p className="text-sm text-earth-brown/60">{t('userRating')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#FDF6E3"/>
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-wheat-cream relative">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-32 h-32 border-2 border-harvest-gold/20 rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-48 h-48 border-2 border-sunset-orange/20 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 border border-leaf-green/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <span className="badge-harvest mb-4">Why Choose Us</span>
            <h2 className="section-heading font-display">
              Empowering Agricultural <span className="gradient-text">Excellence</span>
            </h2>
            <p className="section-subheading">
              Modern technology meets traditional farming for a sustainable future
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                color: 'harvest-gold',
                bgColor: 'from-harvest-gold/20 to-sunset-orange/10',
                title: 'AI-Powered Pricing',
                description: 'Get intelligent price suggestions based on market trends, demand forecasts, and regional data.',
              },
              {
                icon: Shield,
                color: 'leaf-green',
                bgColor: 'from-leaf-green/20 to-leaf-green-light/10',
                title: 'Verified & Secure',
                description: 'All farmers and buyers are verified. Secure transactions with complete transparency.',
              },
              {
                icon: Users,
                color: 'terracotta',
                bgColor: 'from-terracotta/20 to-sunset-orange/10',
                title: 'Direct Connection',
                description: 'Connect directly with buyers. No middlemen means better prices for everyone.',
              },
              {
                icon: BarChart3,
                color: 'sunset-orange',
                bgColor: 'from-sunset-orange/20 to-harvest-gold/10',
                title: 'Demand Analytics',
                description: 'District-wise demand heatmaps help you decide what to grow and where to sell.',
              },
              {
                icon: Wheat,
                color: 'harvest-gold-dark',
                bgColor: 'from-harvest-gold/20 to-earth-brown/10',
                title: 'Organic Support',
                description: 'Special category for organic produce with certification verification.',
              },
              {
                icon: Truck,
                color: 'earth-brown',
                bgColor: 'from-earth-brown/15 to-harvest-gold/10',
                title: 'Easy Logistics',
                description: 'Integrated logistics support for seamless delivery across regions.',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group card-hover text-center"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 mb-6 rounded-2xl 
                              bg-gradient-to-br ${feature.bgColor}
                              group-hover:scale-110 group-hover:shadow-lg transition-all duration-500 border border-${feature.color}/20`}>
                  <feature.icon className={`text-${feature.color}`} size={32} />
                </div>
                <h3 className="text-xl font-bold mb-3 text-soil-dark font-display">{feature.title}</h3>
                <p className="text-earth-brown/70 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-br from-soil-dark via-earth-brown to-soil-dark relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-harvest-gold/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-sunset-orange/10 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: 5000, suffix: '+', label: 'Active Farmers', icon: '👨‍🌾' },
              { value: 10000, suffix: '+', label: 'Products Listed', icon: '🌾' },
              { value: 15000, suffix: '+', label: 'Successful Orders', icon: '📦' },
              { value: 98, suffix: '%', label: 'Satisfaction Rate', icon: '⭐' },
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-3xl mb-2 group-hover:scale-125 transition-transform duration-300">{stat.icon}</div>
                <div className={`text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-harvest-gold via-sunset-orange to-terracotta bg-clip-text text-transparent`}>
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-wheat-cream/70 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-wheat-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="badge-success mb-4">Simple Process</span>
            <h2 className="section-heading font-display">How It Works</h2>
            <p className="section-subheading">Start selling or buying in just 3 simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a farmer or buyer in minutes. Verification ensures trust.', emoji: '👤' },
              { step: '02', title: 'List or Browse', desc: 'Farmers list products with AI pricing. Buyers browse with smart filters.', emoji: '🌾' },
              { step: '03', title: 'Trade & Grow', desc: 'Direct transactions, secure payments, and continuous growth.', emoji: '🤝' },
            ].map((item, index) => (
              <div key={index} className="relative group">
                <div className="card text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 text-8xl font-bold text-harvest-gold/10 -mr-4 -mt-4 
                                group-hover:text-harvest-gold/20 transition-colors duration-500">
                    {item.step}
                  </div>
                  <div className="relative z-10">
                    <div className="w-14 h-14 bg-gradient-to-br from-harvest-gold to-sunset-orange text-white rounded-2xl flex items-center 
                                  justify-center font-bold mb-4 mx-auto group-hover:scale-110 group-hover:shadow-lg transition-all duration-500 text-2xl">
                      {item.emoji}
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-soil-dark font-display">{item.title}</h3>
                    <p className="text-earth-brown/70">{item.desc}</p>
                  </div>
                </div>
                {index < 2 && (
                  <ChevronRight className="hidden md:block absolute top-1/2 -right-5 transform -translate-y-1/2 
                                         text-harvest-gold/30 z-20" size={32} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        {/* Farm Background */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1574943320219-553eb213f72d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-soil-dark/95 via-earth-brown/90 to-soil-dark/95"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-harvest-gold/20 to-sunset-orange/10"></div>
        </div>
        
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-harvest-gold/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-sunset-orange/20 rounded-full blur-3xl animate-pulse-slow"></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-wheat-cream font-display">
            Ready to Transform Your Agricultural Trade?
          </h2>
          <p className="text-xl mb-10 text-wheat-cream/80 max-w-2xl mx-auto">
            Join thousands of farmers and buyers who are already experiencing fair, transparent, and efficient trading.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="group bg-gradient-to-r from-harvest-gold via-sunset-orange to-terracotta text-white px-10 py-4 rounded-2xl font-bold 
                       hover:shadow-[0_20px_60px_-15px_rgba(212,168,75,0.5)] transition-all duration-500 inline-flex items-center 
                       justify-center shadow-xl hover:scale-105 active:scale-95"
            >
              Create Free Account
              <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform duration-300" size={20} />
            </Link>
            <Link
              to="/marketplace"
              className="bg-white/10 backdrop-blur-md border-2 border-wheat-cream/30 text-wheat-cream px-10 py-4 rounded-2xl font-bold 
                       hover:bg-white/20 hover:border-harvest-gold/50 transition-all duration-500
                       hover:scale-105 active:scale-95"
            >
              Explore Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
