import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Smartphone,
  Headphones,
  Laptop,
  Watch,
  Gamepad2,
  Home,
} from 'lucide-react';
import { LiquidTiltCard, RevealOnScroll } from './MotionEffects';

interface CategoryGridProps {
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  setActivePage: (page: 'shop') => void;
}

const CATEGORY_DATA = [
  {
    name: 'Audio & Headphones',
    shortLabel: 'Audio',
    icon: Headphones,
    image:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Smart Gadgets',
    shortLabel: 'Smartwatches',
    icon: Watch,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Smartphones & Accessories',
    shortLabel: 'Phones',
    icon: Smartphone,
    image:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Computer Accessories',
    shortLabel: 'Accessories',
    icon: Laptop,
    image:
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Gaming Accessories',
    shortLabel: 'Gaming',
    icon: Gamepad2,
    image:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600',
  },
  {
    name: 'Smart Home Devices',
    shortLabel: 'Smart Home',
    icon: Home,
    image:
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=600',
  },
];

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  selectedCategory,
  setSelectedCategory,
  setActivePage,
}) => {
  return (
    <section className="py-14 sm:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="flex items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-2xl sm:text-3xl font-black text-[#0b2217] dark:text-white tracking-tight whitespace-nowrap">
              Shop By Category
            </h2>
            <div className="hidden sm:block h-px flex-1 bg-gradient-to-r from-[#5a8f1b]/40 via-[#0b2217]/10 dark:from-[#c6f362]/45 dark:via-white/10 to-transparent" />
          </div>

          <button
            onClick={() => {
              setSelectedCategory('All Products');
              setActivePage('shop');
            }}
            className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#1e3d2d] hover:text-[#3d7012] dark:text-[#dce8e0] dark:hover:text-[#c6f362] transition-colors group shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline">View All Categories</span>
            <span className="w-7 h-7 rounded-full bg-[#c6f362] text-[#07150e] flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-[0_0_16px_rgba(145,205,42,0.42)]">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </RevealOnScroll>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {CATEGORY_DATA.map((cat, idx) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;

            return (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <LiquidTiltCard
                  intensity={8}
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setActivePage('shop');
                  }}
                  className={`liquid-glass-card rounded-[24px] h-56 sm:h-68 flex flex-col justify-between p-4 cursor-pointer group ${
                    isSelected ? 'border-[#6ba822] dark:border-[#c6f362]/70 ring-1 ring-[#6ba822]/40 dark:ring-[#c6f362]/40' : ''
                  }`}
                >
                  <div className="absolute inset-0 z-0 overflow-hidden rounded-[24px]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover opacity-85 dark:opacity-75 group-hover:scale-110 group-hover:opacity-95 transition-all duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05100b]/90 via-[#071911]/45 to-[#0b2619]/20 group-hover:via-[#071911]/30 transition-colors duration-500" />
                  </div>

                  <div className="relative z-10 flex justify-between items-start">
                    <div className="w-9 h-9 rounded-xl bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-[#c6f362] group-hover:bg-[#c6f362] group-hover:text-[#07150e] transition-colors duration-300">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="relative z-10">
                    <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight group-hover:text-[#c6f362] transition-colors">
                      {cat.shortLabel}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#dce8e0] group-hover:text-white mt-1">
                      Shop Now
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform text-[#c6f362]" />
                    </span>
                  </div>
                </LiquidTiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
