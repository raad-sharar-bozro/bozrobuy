import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ActivePage } from '../types';
import { MagneticButton, RevealOnScroll } from './MotionEffects';

interface SpecialOfferBannerProps {
  setActivePage: (page: ActivePage) => void;
}

export const SpecialOfferBanner: React.FC<SpecialOfferBannerProps> = ({
  setActivePage,
}) => {
  return (
    <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <RevealOnScroll>
        <div className="relative overflow-hidden rounded-[32px] liquid-glass-strong p-8 sm:p-12 lg:p-14 border border-[#0b2217]/12 dark:border-white/15">
          {/* Ambient lime dappled lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 bottom-0 w-[420px] h-[420px] rounded-full blur-[100px] opacity-35 dark:opacity-50 animate-glow"
            style={{
              background:
                'radial-gradient(circle, rgba(198,243,98,0.38) 0%, rgba(28,88,52,0.35) 55%, transparent 75%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-[360px] h-[360px] rounded-full blur-[100px] opacity-25 dark:opacity-30"
            style={{
              background:
                'radial-gradient(circle, rgba(145,220,115,0.35) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Floating Product Visual */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative w-60 h-60 sm:w-72 sm:h-72 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#5a941a]/40 dark:border-[#c6f362]/45 shadow-[0_0_40px_rgba(145,205,42,0.2)] dark:shadow-[0_0_45px_rgba(198,243,98,0.22)] animate-pulse"
                />
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 2 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className="w-[82%] h-[82%] rounded-full overflow-hidden liquid-glass p-2 animate-float"
                >
                  <img
                    src="https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=700"
                    alt="New Arrival Wireless Earbuds"
                    className="w-full h-full object-cover rounded-full"
                  />
                </motion.div>
              </div>
              <div
                aria-hidden="true"
                className="-mt-4 w-56 sm:w-64 h-7 rounded-[100%] bg-gradient-to-b from-[#cfe3d4] to-[#9ab8a1] dark:from-[#204c34] dark:to-[#06120c] border-t border-white/70 dark:border-[#c6f362]/30 shadow-[0_18px_36px_rgba(11,34,23,0.18)] dark:shadow-[0_20px_40px_rgba(0,0,0,0.85)]"
              />
            </div>

            {/* Right Editorial Copy */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.34em] text-[#3a7012] dark:text-[#d9f599]">
                New Arrival
              </span>

              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0b2217] dark:text-white tracking-tight leading-[1.06]">
                Small Size.
                <br />
                <span>Big </span>
                <span className="font-script italic text-[#4a8516] dark:text-[#c6f362] font-bold text-[1.12em] dark:drop-shadow-[0_0_20px_rgba(198,243,98,0.4)]">
                  Performance.
                </span>
              </h2>

              <p className="text-[#365444] dark:text-[#b8cbc0] text-sm sm:text-base max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Experience sound and smart tech like never before. Authentic gadgets with official warranty and instant bKash, Nagad & COD checkout across Bangladesh.
              </p>

              <div className="pt-2">
                <MagneticButton
                  onClick={() => setActivePage('shop')}
                  className="btn-lime px-8 py-4 rounded-full font-black text-xs sm:text-sm uppercase tracking-[0.14em] inline-flex items-center justify-center gap-3 group cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
