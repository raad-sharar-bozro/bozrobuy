import React from 'react';
import { Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { ActivePage } from '../types';

interface SpecialOfferBannerProps {
  setActivePage: (page: ActivePage) => void;
}

export const SpecialOfferBanner: React.FC<SpecialOfferBannerProps> = ({ setActivePage }) => {
  return (
    <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-950 p-8 sm:p-12 text-white shadow-2xl">
        {/* Background decorative lighting */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-indigo-200 text-xs font-bold">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span>Bozro Buy Tech Festival</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Upgrade to Flagship Performance Today.
            </h2>

            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Explore authentic smartphones, premium audio gear, and advanced smart gadgets with official warranty, genuine BDT pricing, and instant bKash or Nagad checkout.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-lg-end">
            <button
              onClick={() => setActivePage('shop')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-base shadow-xl shadow-pink-500/30 hover:shadow-pink-500/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 group w-full sm:w-auto"
            >
              <span>Shop Deals Now</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
