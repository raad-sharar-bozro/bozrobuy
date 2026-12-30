import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from 'motion/react';

/**
 * Razor-thin electric lime glowing progress bar across the top edge.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[100] pointer-events-none bg-gradient-to-r from-[#5fd675] via-[#c6f362] to-[#e9ff9c] shadow-[0_0_14px_rgba(198,243,98,0.85)]"
    />
  );
};

/**
 * Subtle ambient lime-emerald spotlight that smoothly follows the user's cursor.
 * Disabled automatically on touch devices.
 */
export const CursorAmbientGlow: React.FC = () => {
  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 24, mass: 0.6 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFine) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY, visible]);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
        opacity: visible ? 1 : 0,
      }}
      className="fixed top-0 left-0 w-[520px] h-[520px] rounded-full pointer-events-none z-0 transition-opacity duration-500 hidden md:block"
    >
      <div
        className="w-full h-full rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(198, 243, 98, 0.085) 0%, rgba(46, 133, 86, 0.045) 38%, transparent 70%)',
        }}
      />
    </motion.div>
  );
};

interface LiquidTiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  intensity?: number;
  glowColor?: string;
}

/**
 * Interactive Liquid Glass card with mouse-tracking 3D tilt and specular spotlight sheen.
 */
export const LiquidTiltCard: React.FC<LiquidTiltCardProps> = ({
  children,
  className = '',
  onClick,
  intensity = 7,
  glowColor = 'rgba(198, 243, 98, 0.16)',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const relX = useMotionValue(0.5);
  const relY = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const rotateX = useSpring(useTransform(relY, [0, 1], [intensity, -intensity]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(relX, [0, 1], [-intensity, intensity]), {
    stiffness: 220,
    damping: 22,
  });

  const spotX = useTransform(relX, (v) => `${v * 100}%`);
  const spotY = useTransform(relY, (v) => `${v * 100}%`);
  const spotlightBg = useTransform(
    [spotX, spotY],
    ([x, y]) =>
      `radial-gradient(320px circle at ${x} ${y}, ${glowColor}, transparent 68%)`
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    relX.set((e.clientX - rect.left) / rect.width);
    relY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    relX.set(0.5);
    relY.set(0.5);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1000,
        transformStyle: 'preserve-3d',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Dynamic liquid specular spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBg }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
      />
      {/* Top glass refraction line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent z-10"
      />
      {children}
    </motion.div>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

/**
 * Button that subtly pulls toward the pointer for tactile premium feel.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.22,
  onClick,
  disabled,
  type = 'button',
  title,
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: disabled ? 1 : 0.96 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Scroll-triggered entrance animation with crisp deceleration curve.
 */
export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 28,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
