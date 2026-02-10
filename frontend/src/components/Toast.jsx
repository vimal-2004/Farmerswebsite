import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X, Sparkles, Package, TrendingUp } from 'lucide-react';

const Toast = ({ 
  show, 
  onClose, 
  type = 'success', 
  title, 
  message, 
  duration = 5000,
  productData = null 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setIsLeaving(false);
      
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleClose();
        }, duration);
        return () => clearTimeout(timer);
      }
    }
  }, [show, duration]);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  if (!isVisible) return null;

  const typeStyles = {
    success: {
      bg: 'bg-gradient-to-br from-green-50 to-emerald-50',
      border: 'border-green-200',
      icon: CheckCircle,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      titleColor: 'text-green-800',
      progressColor: 'bg-green-500',
    },
    error: {
      bg: 'bg-gradient-to-br from-red-50 to-rose-50',
      border: 'border-red-200',
      icon: XCircle,
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      titleColor: 'text-red-800',
      progressColor: 'bg-red-500',
    },
    warning: {
      bg: 'bg-gradient-to-br from-yellow-50 to-amber-50',
      border: 'border-yellow-200',
      icon: AlertCircle,
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      titleColor: 'text-yellow-800',
      progressColor: 'bg-yellow-500',
    },
    info: {
      bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
      border: 'border-blue-200',
      icon: Info,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-800',
      progressColor: 'bg-blue-500',
    },
  };

  const style = typeStyles[type] || typeStyles.success;
  const Icon = style.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm pointer-events-auto transition-opacity duration-300 ${
          isLeaving ? 'opacity-0' : 'opacity-100'
        }`}
        onClick={handleClose}
      />
      
      {/* Toast Card */}
      <div 
        className={`relative pointer-events-auto w-full max-w-md transform transition-all duration-300 ${
          isLeaving 
            ? 'opacity-0 scale-95 translate-y-4' 
            : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        <div className={`${style.bg} ${style.border} border-2 rounded-3xl shadow-2xl overflow-hidden`}>
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative p-6">
            {/* Close Button */}
            <button 
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/50 transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>

            {/* Success Animation */}
            {type === 'success' && (
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center animate-bounce-in">
                    <CheckCircle size={40} className="text-green-600" />
                  </div>
                  <div className="absolute -top-1 -right-1">
                    <Sparkles size={24} className="text-yellow-500 animate-pulse" />
                  </div>
                </div>
              </div>
            )}

            {/* Title */}
            <h3 className={`text-2xl font-bold text-center ${style.titleColor} mb-2`}>
              {title || (type === 'success' ? '🎉 Success!' : type === 'error' ? 'Oops!' : 'Notice')}
            </h3>

            {/* Message */}
            <p className="text-gray-600 text-center mb-4">
              {message}
            </p>

            {/* Product Preview (for product creation success) */}
            {productData && type === 'success' && (
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 mb-4 border border-white/50">
                <div className="flex items-center gap-4">
                  {productData.image ? (
                    <img 
                      src={productData.image} 
                      alt={productData.name}
                      className="w-16 h-16 rounded-xl object-cover shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-md">
                      <Package size={28} className="text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{productData.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-semibold text-green-600">₹{productData.price}</span>
                      <span>per {productData.unit}</span>
                    </div>
                  </div>
                </div>

                {productData.aiPrice && (
                  <div className="mt-3 flex items-center gap-2 text-sm bg-blue-50 rounded-lg px-3 py-2">
                    <TrendingUp size={16} className="text-blue-600" />
                    <span className="text-blue-700">
                      AI Suggested: <strong>₹{productData.aiPrice}</strong>
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              {type === 'success' && productData && (
                <>
                  <button 
                    onClick={() => window.location.href = '/my-products'}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30"
                  >
                    View My Products
                  </button>
                  <button 
                    onClick={handleClose}
                    className="flex-1 py-3 px-4 bg-white text-gray-700 rounded-xl font-semibold border-2 border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    Add Another
                  </button>
                </>
              )}
              {type === 'error' && (
                <button 
                  onClick={handleClose}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-red-600 to-rose-500 text-white rounded-xl font-semibold hover:from-red-700 hover:to-rose-600 transition-all shadow-lg shadow-red-500/30"
                >
                  Try Again
                </button>
              )}
              {type !== 'success' && type !== 'error' && (
                <button 
                  onClick={handleClose}
                  className="flex-1 py-3 px-4 bg-gray-800 text-white rounded-xl font-semibold hover:bg-gray-900 transition-all"
                >
                  Got it
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          {duration > 0 && (
            <div className="h-1 bg-gray-200">
              <div 
                className={`h-full ${style.progressColor} transition-all ease-linear`}
                style={{ 
                  width: '100%',
                  animation: `shrink ${duration}ms linear forwards`
                }}
              />
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default Toast;
