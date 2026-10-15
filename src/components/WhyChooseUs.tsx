import React from 'react';
import { ShieldCheck, Truck, Headphones, Award, RefreshCw, Zap } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const benefits = [
    {
      icon: ShieldCheck,
      title: '100% Authentic Products',
      description: 'We source directly from authorized manufacturers to guarantee genuine tech gear with full warranty.',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Truck,
      title: 'Fast Nationwide Delivery',
      description: 'Rapid delivery across all 64 districts in Bangladesh via trusted courier partners with live tracking.',
      color: 'bg-purple-50 text-purple-600',
    },
    {
      icon: Zap,
      title: 'bKash, Nagad & COD',
      description: 'Flexible and secure payment options including mobile financial services (bKash/Nagad) and Cash on Delivery.',
      color: 'bg-pink-50 text-pink-600',
    },
    {
      icon: Headphones,
      title: '24/7 Expert Support',
      description: 'Our tech support team is always ready to assist you with product selection, setup, and troubleshooting.',
      color: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-transparent via-indigo-50/40 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Why Choose Bozro Buy?
          </h2>
          <p className="text-slate-600 mt-2 text-base">
            We are committed to delivering a superior technology shopping experience built on trust, quality, and convenience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col items-text-start"
              >
                <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center mb-6 shadow-md`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
