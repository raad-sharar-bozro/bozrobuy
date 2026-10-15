import React, { useState } from 'react';
import { Sparkles, Send, Phone, Mail, MapPin, Lock, MessageCircle, Facebook, Instagram } from 'lucide-react';
import { ActivePage } from '../types';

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
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter row */}
        <div className="bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 rounded-3xl p-8 sm:p-12 border border-indigo-900/50 mb-16 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-pink-400 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-4 h-4" /> Stay Updated
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Subscribe to Bozro Buy Insider
            </h3>
            <p className="text-slate-400 text-sm max-w-md">
              Get instant updates on new tech arrivals, exclusive festival discounts, and special BDT offers.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            {subscribed ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-6 py-3.5 rounded-2xl text-sm font-bold flex items-center gap-2">
                <span>✓ Successfully subscribed! Welcome aboard.</span>
              </div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 px-5 py-3.5 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:w-80"
                />
                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-pink-600 text-white font-bold text-sm shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span>Subscribe</span>
                  <Send className="w-4 h-4" />
                </button>
              </>
            )}
          </form>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white font-black text-lg">
                BB
              </div>
              <span className="text-2xl font-black text-white tracking-tight">Bozro Buy</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Your ultimate premium e-commerce platform for smartphones, audio gear, and smart gadgets in Bangladesh. Authentic quality, guaranteed satisfaction.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-indigo-400" /> {contactPhone}</div>
              <span>•</span>
              <div className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-pink-400" /> {contactEmail}</div>
              {contactLocation && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-amber-400" /> {contactLocation}</div>
                </>
              )}
            </div>

            {/* Social Media Icons */}
            <div className="flex items-center gap-3 pt-3">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-md"
                  title="WhatsApp"
                >
                  <MessageCircle className="w-5 h-5" />
                </a>
              )}
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-md"
                  title="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
              )}
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-pink-600/20 border border-pink-500/30 text-pink-400 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all shadow-md"
                  title="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActivePage('home')} className="hover:text-white transition-colors">Home</button></li>
              <li><button onClick={() => setActivePage('shop')} className="hover:text-white transition-colors">Shop All Products</button></li>
              <li><button onClick={() => setActivePage('categories')} className="hover:text-white transition-colors">Categories</button></li>
              <li><button onClick={() => setActivePage('deals')} className="hover:text-white transition-colors">Special Deals</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActivePage('about')} className="hover:text-white transition-colors">About Us</button></li>
              <li><button onClick={() => setActivePage('contact')} className="hover:text-white transition-colors">Contact Us</button></li>
              <li><button onClick={() => setActivePage('shipping')} className="hover:text-white transition-colors">Shipping & Returns</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-base mb-4">Legal & Policy</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActivePage('policy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => setActivePage('terms')} className="hover:text-white transition-colors">Terms & Conditions</button></li>
            </ul>
          </div>
        </div>

        {/* Copyright & Discreet Admin Icon */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Bozro Buy. All rights reserved. Designed for Bangladesh with bKash, Nagad & COD.</p>
          
          <div className="flex items-center gap-4">
            <span className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full font-mono font-bold">BDT (৳)</span>
            
            <button
              onClick={() => setActivePage('admin')}
              className="p-2 rounded-xl text-slate-600 hover:text-amber-400 hover:bg-slate-800 transition-colors"
              title="Admin Panel (ID: 9320)"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
