import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Truck, Headphones, Award } from 'lucide-react';
import { ActivePage, Product } from '../types';

interface HeroProps {
  setActivePage: (page: ActivePage) => void;
  featuredProduct: Product;
  onSelectProduct: (product: Product) => void;
  products: Product[];
}

export const Hero: React.FC<HeroProps> = ({ setActivePage, featuredProduct, onSelectProduct, products }) => {
  return (
    <div className="relative overflow-hidden bg-[#090d16] text-white pt-16 pb-24 lg:pt-24 lg:pb-36">
      {/* Background neon mesh gradients matching Screenshot 1 */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-tr from-indigo-600/30 via-purple-600/25 to-pink-600/30 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/80 backdrop-blur-xl border border-indigo-500/30 shadow-2xl shadow-indigo-500/10">
              <Sparkles className="w-4 h-4 text-pink-400 animate-spin" />
              <span className="text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Next-Gen Electronics & Smart Gadgets
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1]">
              Upgrade Your World with <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">Smarter Tech.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Experience the pinnacle of innovation. Discover premium smartphones, immersive audio, gaming gear, and smart living devices engineered for high performance and timeless elegance.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => setActivePage('shop')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-base shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 group"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setActivePage('deals')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900/90 backdrop-blur-md text-white font-bold text-base border border-slate-700/80 shadow-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5 text-amber-400" />
                <span>Discover Deals</span>
              </button>
            </div>

            {/* Trust badges row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 max-w-lg mx-auto lg:mx-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">Fast Delivery</p>
                  <p className="text-[11px] text-slate-400">All over Bangladesh</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-950/80 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">Secure Pay</p>
                  <p className="text-[11px] text-slate-400">bKash, Nagad, COD</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-pink-950/80 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">24/7 Support</p>
                  <p className="text-[11px] text-slate-400">Dedicated assistance</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right 3D Glassmorphism Hero Visual Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Outer Glow */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-pink-500 rounded-3xl blur-2xl opacity-40 -rotate-6 scale-95" />

              {/* Main Card */}
              <div 
                onClick={() => onSelectProduct(featuredProduct)}
                className="relative bg-slate-900/90 backdrop-blur-2xl rounded-3xl p-6 border border-slate-700/80 shadow-2xl cursor-pointer group hover:scale-[1.02] transition-all"
              >
                <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-md z-10">
                  FEATURED
                </div>

                <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden mb-6 bg-slate-950">
                  <img
                    src={featuredProduct.imageUrl}
                    alt={featuredProduct.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-4">
                    <div className="text-white">
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                        {featuredProduct.category}
                      </p>
                      <h3 className="text-lg font-bold">{featuredProduct.name}</h3>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-black text-white">
                      ৳{featuredProduct.price.toLocaleString()}
                    </span>
                    {featuredProduct.originalPrice && (
                      <span className="block text-sm text-slate-400 line-through">
                        ৳{featuredProduct.originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <button className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 group-hover:bg-indigo-700 transition-colors">
                    View Details
                  </button>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-6 -left-6 bg-slate-900/95 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Bozro Buy Quality</p>
                  <p className="text-base font-black text-white">100% Authentic</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* 3D Rolling UI Marquee Carousel (Inspired by Screenshot 2) */}
        <div className="mt-20 pt-10 border-t border-slate-800/80 overflow-hidden">
          <p className="text-center text-xs uppercase tracking-widest text-indigo-400 font-extrabold mb-8">
            ✦ Trending Tech Showcase ✦
          </p>

          <div className="relative w-full flex overflow-x-auto gap-6 pb-4 scrollbar-none snap-x">
            {products.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="shrink-0 w-64 h-80 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 shadow-2xl p-4 flex flex-col justify-between cursor-pointer group hover:border-indigo-500/50 hover:scale-105 transition-all snap-center"
              >
                <div className="relative h-48 rounded-2xl overflow-hidden bg-slate-950">
                  <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div>
                  <p className="text-xs text-indigo-400 font-medium truncate">{p.category}</p>
                  <h4 className="text-sm font-bold text-white truncate">{p.name}</h4>
                  <p className="text-sm font-black text-pink-400 mt-1">৳{p.price.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
