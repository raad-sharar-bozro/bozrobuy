import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Phone,
  Mail,
  MapPin,
  Lock,
  MessageCircle,
  Facebook,
  Instagram,
} from 'lucide-react';
import { ActivePage } from '../types';
import { MagneticButton, RevealOnScroll } from './MotionEffects';

interface FooterProps {
  setActivePage: (page: ActivePage) => void;
  contactPhone: string;
  contactEmail: string;
  contactLocation?: string;
  whatsappUrl: string;
  facebookUrl: string;
  instagramUrl: string;
}

export const Footer: React.FC<FooterProps> = ({
  setActivePage,
  contactPhone,
  contactEmail,
  contactLocation,
  whatsappUrl,
  facebookUrl,
  instagramUrl,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="relative z-10 mt-12 border-t border-[#0b2217]/10 dark:border-white/[0.08] bg-white/75 dark:bg-[#040c08]/90 backdrop-blur-xl text-[#365444] dark:text-[#b7c9be] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Liquid-Glass Card */}
        <RevealOnScroll className="liquid-glass-strong rounded-[28px] p-8 sm:p-10 mb-14 flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full blur-3xl opacity-30"
            style={{
              background:
                'radial-gradient(circle, rgba(198,243,98,0.4) 0%, transparent 70%)',
            }}
          />

          <div className="space-y-2 text-center lg:text-left relative z-10">
            <div className="inline-flex items-center gap-2 text-[#3a7012] dark:text-[#c6f362] text-[11px] font-extrabold uppercase tracking-[0.28em]">
              <Sparkles className="w-3.5 h-3.5" /> Stay Updated
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0b2217] dark:text-white tracking-tight">
              Join Bozro Buy Insider
            </h3>
            <p className="text-[#4f6b5b] dark:text-[#96ada0] text-sm max-w-md">
              Get early access to new arrivals, limited drops, and festival BDT discounts.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full lg:w-auto flex flex-col sm:flex-row gap-3 relative z-10"
          >
            {subscribed ? (
              <div className="bg-[#c6f362]/25 dark:bg-[#c6f362]/10 border border-[#5a941a]/40 dark:border-[#c6f362]/35 text-[#22470b] dark:text-[#c6f362] px-6 py-3.5 rounded-full text-sm font-bold flex items-center gap-2">
                <span>✓ Subscribed! Welcome to Bozro Buy.</span>
              </div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="bg-white/90 dark:bg-white/[0.06] border border-[#0b2217]/15 dark:border-white/15 text-[#0b2217] dark:text-white placeholder-[#536d5e] dark:placeholder-[#96ada0] px-5 py-3.5 rounded-full text-sm focus:outline-none focus:border-[#5a941a] dark:focus:border-[#c6f362]/60 sm:w-72"
                />
                <MagneticButton
                  type="submit"
                  className="btn-lime px-7 py-3.5 rounded-full font-black text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Subscribe</span>
                  <Send className="w-3.5 h-3.5" />
                </MagneticButton>
              </>
            )}
          </form>
        </RevealOnScroll>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#0b2217]/10 dark:border-white/[0.08]">
          <div className="lg:col-span-2 space-y-4">
            <button
              onClick={() => setActivePage('home')}
              className="flex items-center gap-2.5 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#c6f362] text-[#07150e] flex items-center justify-center font-black text-xs shadow-[0_0_20px_rgba(145,205,42,0.4)]">
                BB
              </div>
              <span className="text-xl font-black tracking-[0.18em] text-[#0b2217] dark:text-white uppercase">
                BOZRO<span className="text-[#4a8516] dark:text-[#c6f362]">BUY</span>
              </span>
            </button>

            <p className="text-sm text-[#4f6b5b] dark:text-[#96ada0] leading-relaxed max-w-sm">
              Bangladesh's destination for next-gen smartphones, immersive audio, smartwatches, and gaming gear. Authentic quality, effortless checkout.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#365444] dark:text-[#b7c9be]">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" /> {contactPhone}
              </span>
              <span className="text-[#0b2217]/20 dark:text-white/20">•</span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" /> {contactEmail}
              </span>
              {contactLocation && (
                <>
                  <span className="text-[#0b2217]/20 dark:text-white/20">•</span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" />{' '}
                    {contactLocation}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-[#2e660c] dark:text-[#c6f362] hover:bg-[#c6f362] hover:text-[#07150e] transition-all"
                  title="WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-[#2e660c] dark:text-[#c6f362] hover:bg-[#c6f362] hover:text-[#07150e] transition-all"
                  title="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-[#2e660c] dark:text-[#c6f362] hover:bg-[#c6f362] hover:text-[#07150e] transition-all"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-[#0b2217] dark:text-white font-bold text-sm uppercase tracking-[0.14em] mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm text-[#4f6b5b] dark:text-[#96ada0]">
              <li>
                <button
                  onClick={() => setActivePage('home')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('shop')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Shop All Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('categories')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Categories
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('deals')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Special Deals
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[#0b2217] dark:text-white font-bold text-sm uppercase tracking-[0.14em] mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#4f6b5b] dark:text-[#96ada0]">
              <li>
                <button
                  onClick={() => setActivePage('about')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('contact')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('shipping')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Shipping & Returns
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[#0b2217] dark:text-white font-bold text-sm uppercase tracking-[0.14em] mb-4">
              Legal & Policy
            </h4>
            <ul className="space-y-2.5 text-sm text-[#4f6b5b] dark:text-[#96ada0]">
              <li>
                <button
                  onClick={() => setActivePage('policy')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePage('terms')}
                  className="hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Admin Trigger */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#546e5f] dark:text-[#7e9689] gap-4">
          <p>
            © {new Date().getFullYear()} Bozro Buy. Crafted for Bangladesh with bKash, Nagad & COD.
          </p>

          <div className="flex items-center gap-3">
            <span className="liquid-glass text-[#2e660c] dark:text-[#c6f362] px-3 py-1 rounded-full font-mono font-bold text-[11px]">
              BDT (৳)
            </span>

            <button
              onClick={() => setActivePage('admin')}
              className="p-2 rounded-full text-[#546e5f] hover:text-[#3f7a12] hover:bg-[#0b2217]/[0.06] dark:text-[#7e9689] dark:hover:text-[#c6f362] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              title="Admin Panel"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
