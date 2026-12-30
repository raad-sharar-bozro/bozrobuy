import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from 'motion/react';
import {
  ArrowRight,
  Play,
  Leaf,
  ShieldCheck,
  Truck,
  Lock,
} from 'lucide-react';
import { ActivePage, Product } from '../types';
import { MagneticButton } from './MotionEffects';

interface HeroProps {
  setActivePage: (page: ActivePage) => void;
  featuredProduct: Product;
  onSelectProduct: (product: Product) => void;
  products: Product[];
}

export const Hero: React.FC<HeroProps> = ({
  setActivePage,
  featuredProduct,
  onSelectProduct,
  products,
}) => {
  const heroRef = useRef<HTMLDivElement>(null);

  const heroShowcase =
    products.find((p) => p.category.toLowerCase().includes('audio')) ||
    featuredProduct;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const pedestalY = useTransform(scrollYProgress, [0, 1], [0, 95]);
  const pedestalScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 40]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 160,
    damping: 22,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 160,
    damping: 22,
  });
  const haloX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-18, 18]), {
    stiffness: 110,
    damping: 24,
  });
  const haloY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-14, 14]), {
    stiffness: 110,
    damping: 24,
  });

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const marqueeItems = [...products, ...products];

  return (
    <section
      ref={heroRef}
      onMouseMove={handleStageMove}
      onMouseLeave={handleStageLeave}
      className="relative overflow-hidden pt-6 pb-16 lg:pt-12 lg:pb-24"
    >
      {/* Dappled forest emerald lighting & caustic orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] w-[640px] h-[640px] rounded-full blur-[120px] opacity-40 dark:opacity-55 animate-caustic"
        style={{
          background:
            'radial-gradient(circle, rgba(145, 210, 88, 0.34) 0%, rgba(34, 98, 58, 0.38) 45%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-[480px] h-[480px] rounded-full blur-[110px] opacity-25 dark:opacity-40 animate-glow"
        style={{
          background:
            'radial-gradient(circle, rgba(24, 90, 56, 0.55) 0%, transparent 70%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
          {/* LEFT EDITORIAL COLUMN */}
          <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-4"
            >
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.34em] text-[#3a7012] dark:text-[#d9f599]">
                Next-Gen Gadgets
              </span>
              <span className="hidden sm:inline-block w-16 h-px bg-gradient-to-r from-[#5a8f1b]/65 dark:from-[#c6f362]/70 to-transparent" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-5xl sm:text-6xl lg:text-[4.65rem] font-black text-[#0b2217] dark:text-white tracking-[-0.03em] leading-[1.02]"
            >
              Power Up
              <br />
              <span className="inline-flex flex-wrap items-baseline justify-center lg:justify-start gap-x-4 mt-1">
                <span>Your</span>
                <span className="relative inline-block font-script italic font-bold text-[#4a8516] dark:text-[#c6f362] text-[1.16em] leading-none pr-2 dark:drop-shadow-[0_0_24px_rgba(198,243,98,0.45)]">
                  World.
                  <motion.svg
                    viewBox="0 0 220 20"
                    fill="none"
                    className="absolute -bottom-2 left-0 w-full h-4 text-[#6ba822] dark:text-[#c6f362]"
                  >
                    <motion.path
                      d="M4 14C62 4 152 3 216 9"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </motion.svg>
                </span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2 }}
              className="text-base sm:text-lg text-[#365444] dark:text-[#b7c9be] max-w-md mx-auto lg:mx-0 leading-relaxed"
            >
              Smart. Sleek. Reliable.
              <br />
              Premium tech & gadgets built to keep you ahead in Bangladesh.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5 pt-2"
            >
              <MagneticButton
                onClick={() => setActivePage('shop')}
                className="btn-lime w-full sm:w-auto px-8 py-4 rounded-full font-black text-xs sm:text-sm uppercase tracking-[0.14em] flex items-center justify-center gap-3 group cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </MagneticButton>

              <button
                onClick={() => onSelectProduct(heroShowcase)}
                className="group flex items-center gap-3.5 text-left cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-[#0b2217] text-[#c6f362] dark:bg-white dark:text-[#07150e] flex items-center justify-center shadow-[0_8px_22px_rgba(11,34,23,0.22)] dark:shadow-[0_0_24px_rgba(255,255,255,0.22)] group-hover:bg-[#c6f362] group-hover:text-[#07150e] group-hover:scale-105 transition-all">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
                <div>
                  <span className="block text-sm font-bold text-[#0b2217] dark:text-white group-hover:text-[#3f7a12] dark:group-hover:text-[#c6f362] transition-colors">
                    Watch Collection
                  </span>
                  <span className="block text-xs text-[#4f6b5b] dark:text-[#96ada0]">Explore flagship</span>
                </div>
              </button>
            </motion.div>

            {/* 4-Item Trust Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 max-w-xl mx-auto lg:mx-0"
            >
              {[
                { icon: Leaf, title: 'Premium', sub: 'Quality' },
                { icon: ShieldCheck, title: '1 Year', sub: 'Warranty' },
                { icon: Truck, title: 'Fast Delivery', sub: 'All Over BD' },
                { icon: Lock, title: 'Secure', sub: 'bKash & COD' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 justify-center lg:justify-start"
                  >
                    <div className="w-9 h-9 rounded-full border border-[#5a941a]/35 bg-[#c6f362]/25 text-[#2d5c0f] dark:border-[#c6f362]/45 dark:bg-[#c6f362]/[0.06] dark:text-[#c6f362] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-left leading-tight">
                      <p className="text-xs font-bold text-[#0b2217] dark:text-white">{item.title}</p>
                      <p className="text-[11px] text-[#4f6b5b] dark:text-[#96ada0]">{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* RIGHT 3D PEDESTAL PRODUCT SHOWCASE */}
          <motion.div
            style={{ y: pedestalY, scale: pedestalScale }}
            className="lg:col-span-6 relative flex flex-col items-center justify-center pt-6 lg:pt-0"
          >
            <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center">
              <motion.div
                style={{ x: haloX, y: haloY, rotate: ringRotate }}
                aria-hidden="true"
                className="absolute w-[84%] h-[84%] rounded-full border border-[#5a941a]/35 dark:border-[#c6f362]/45 shadow-[0_0_40px_rgba(145,205,42,0.18)] dark:shadow-[0_0_50px_rgba(198,243,98,0.22),inset_0_0_40px_rgba(198,243,98,0.12)]"
              />
              <motion.div
                style={{ x: haloX, y: haloY }}
                aria-hidden="true"
                className="absolute w-[94%] h-[94%] rounded-full border border-dashed border-[#0b2217]/15 dark:border-white/15 animate-spin-slow"
              />

              <div
                aria-hidden="true"
                className="absolute w-[75%] h-[75%] rounded-full blur-3xl opacity-45 dark:opacity-60 animate-glow"
                style={{
                  background:
                    'radial-gradient(circle, rgba(198,243,98,0.38) 0%, rgba(22,74,44,0.28) 55%, transparent 75%)',
                }}
              />

              <motion.div
                onClick={() => onSelectProduct(heroShowcase)}
                style={{
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformPerspective: 1100,
                }}
                whileHover={{ scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="relative z-10 w-[78%] h-[78%] rounded-full p-2.5 liquid-glass cursor-pointer group animate-float"
              >
                <div className="w-full h-full rounded-full overflow-hidden relative bg-[#091c13]">
                  <img
                    src={heroShowcase.imageUrl}
                    alt={heroShowcase.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06120c]/70 via-transparent to-[#c6f362]/10" />
                </div>

                <span className="absolute top-6 right-2 sm:-right-3 px-3.5 py-1.5 rounded-full bg-[#c6f362] text-[#07150e] text-[10px] font-black uppercase tracking-wider shadow-[0_10px_25px_rgba(145,205,42,0.45)]">
                  Featured
                </span>
              </motion.div>

              <motion.button
                onClick={() => onSelectProduct(heroShowcase)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6 }}
                whileHover={{ y: -4, scale: 1.03 }}
                className="absolute bottom-3 left-2 sm:left-0 z-20 liquid-glass-strong rounded-2xl px-4 py-3 text-left flex items-center gap-3 cursor-pointer"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#3f7a12] dark:text-[#c6f362] font-bold">
                    Top Pick
                  </p>
                  <p className="text-sm font-bold text-[#0b2217] dark:text-white max-w-[155px] truncate">
                    {heroShowcase.name}
                  </p>
                </div>
                <div className="pl-3 border-l border-[#0b2217]/15 dark:border-white/15">
                  <span className="text-sm font-black text-[#2e660c] dark:text-[#c6f362]">
                    ৳{heroShowcase.price.toLocaleString()}
                  </span>
                </div>
              </motion.button>
            </div>

            <div
              aria-hidden="true"
              className="relative -mt-6 w-[300px] sm:w-[370px] h-14 rounded-[100%] bg-gradient-to-b from-[#d2e4d5] via-[#a7c2ae] to-[#87a88f] dark:from-[#173626] dark:via-[#0a1d14] dark:to-[#040a07] border-t border-white/70 dark:border-[#c6f362]/25 shadow-[0_24px_45px_rgba(11,34,23,0.2)] dark:shadow-[0_30px_60px_rgba(0,0,0,0.85)]"
            >
              <div className="absolute inset-x-10 top-1 h-2 rounded-full bg-gradient-to-r from-transparent via-white/75 dark:via-[#c6f362]/30 to-transparent blur-[2px]" />
            </div>
          </motion.div>
        </div>

        {/* Seamless Infinite Liquid-Glass Product Marquee */}
        <div className="mt-16 pt-8 border-t border-[#0b2217]/10 dark:border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between mb-5 px-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#3a7012] dark:text-[#c6f362]">
              ✦ Live Showcase
            </span>
            <span className="text-xs text-[#4f6b5b] dark:text-[#96ada0]">Hover to pause • Click to inspect</span>
          </div>

          <div
            className="relative overflow-hidden"
            style={{
              maskImage:
                'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            }}
          >
            <div className="animate-marquee gap-4 py-2">
              {marqueeItems.map((p, idx) => (
                <button
                  key={`${p.id}-${idx}`}
                  onClick={() => onSelectProduct(p)}
                  className="liquid-glass-card rounded-2xl p-2.5 pr-5 flex items-center gap-3.5 shrink-0 cursor-pointer group text-left"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover border border-[#0b2217]/10 dark:border-white/10 group-hover:scale-105 transition-transform"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#0b2217] dark:text-white max-w-[160px] truncate group-hover:text-[#3f7a12] dark:group-hover:text-[#c6f362] transition-colors">
                      {p.name}
                    </p>
                    <p className="text-[11px] font-extrabold text-[#3a7012] dark:text-[#c6f362] mt-0.5">
                      ৳{p.price.toLocaleString()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
