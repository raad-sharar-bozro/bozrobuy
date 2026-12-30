import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Truck, Headphones, Zap } from 'lucide-react';
import { LiquidTiltCard, RevealOnScroll } from './MotionEffects';

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: '100% Authentic Gear',
    description:
      'Sourced directly from authorized brands to guarantee genuine tech with full warranty.',
  },
  {
    icon: Truck,
    title: 'Fast Nationwide Delivery',
    description:
      'Express shipping across all 64 districts in Bangladesh via trusted couriers.',
  },
  {
    icon: Zap,
    title: 'bKash, Nagad & COD',
    description:
      'Seamless local checkout with mobile financial services or Cash on Delivery.',
  },
  {
    icon: Headphones,
    title: '24/7 Expert Support',
    description:
      'Dedicated tech support team ready to help with selection, setup, and warranty.',
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.34em] text-[#3a7012] dark:text-[#c6f362]">
            Why Bozro Buy
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#0b2217] dark:text-white tracking-tight mt-2">
            Crafted for Trust & Speed
          </h2>
          <p className="text-[#4f6b5b] dark:text-[#96ada0] mt-3 text-sm sm:text-base">
            Every order is backed by verified authenticity, transparent BDT pricing, and attentive local care.
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <LiquidTiltCard
                  intensity={6}
                  className="liquid-glass-card rounded-[24px] p-6 h-full flex flex-col group"
                >
                  <div className="w-12 h-12 rounded-2xl border border-[#5a941a]/35 bg-[#c6f362]/25 text-[#2c590f] dark:border-[#c6f362]/40 dark:bg-[#c6f362]/[0.08] dark:text-[#c6f362] flex items-center justify-center mb-5 group-hover:bg-[#c6f362] group-hover:text-[#07150e] transition-colors duration-300 shadow-[0_0_24px_rgba(145,205,42,0.12)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#0b2217] dark:text-white mb-2 group-hover:text-[#3f7a12] dark:group-hover:text-[#c6f362] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4f6b5b] dark:text-[#96ada0] leading-relaxed">
                    {item.description}
                  </p>
                </LiquidTiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
