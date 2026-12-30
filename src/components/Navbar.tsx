import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Search,
  X,
  Home,
  Sun,
  Moon,
  User,
  Store,
  LayoutGrid,
  Tag,
  Info,
  Phone,
} from 'lucide-react';
import { ActivePage, CartItem, Product, UserAccount } from '../types';

interface NavbarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  products: Product[];
  onSelectProduct: (p: Product) => void;
  isDarkTheme: boolean;
  onToggleDarkTheme: () => void;
  setIsUserAuthOpen: (open: boolean) => void;
  currentUser: UserAccount | null;
}

const NAV_ITEMS: {
  id: ActivePage;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'shop', label: 'Shop', shortLabel: 'Shop', icon: Store },
  { id: 'categories', label: 'Categories', shortLabel: 'Catalog', icon: LayoutGrid },
  { id: 'deals', label: 'Deals', shortLabel: 'Deals', icon: Tag },
  { id: 'about', label: 'About', shortLabel: 'About', icon: Info },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact', icon: Phone },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  setActivePage,
  cart,
  setIsCartOpen,
  searchQuery,
  setSearchQuery,
  products,
  onSelectProduct,
  isDarkTheme,
  onToggleDarkTheme,
  setIsUserAuthOpen,
  currentUser,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredSuggestions = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/80 dark:bg-[#06110c]/75 backdrop-blur-2xl border-b border-[#0b2217]/10 dark:border-white/[0.08] py-2.5 shadow-[0_10px_32px_rgba(10,31,21,0.1)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
            : 'bg-transparent py-3.5 md:py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Wordmark Row (visible before scroll on desktop) */}
          <AnimatePresence>
            {!scrolled && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.3 }}
                className="hidden md:flex justify-center mb-3"
              >
                <button
                  onClick={() => setActivePage('home')}
                  className="group flex items-center gap-2 tracking-[0.26em] text-xl font-black text-[#0b2217] dark:text-white uppercase hover:text-[#3f7a12] dark:hover:text-[#c6f362] transition-colors cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#77b824] dark:bg-[#c6f362] shadow-[0_0_12px_rgba(119,184,36,0.65)] dark:shadow-[0_0_12px_#c6f362] group-hover:scale-125 transition-transform" />
                  <span>BOZROBUY</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Navigation Row */}
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            {/* Compact Logo (Mobile always, Desktop when scrolled) */}
            <button
              onClick={() => setActivePage('home')}
              className={`flex items-center gap-2.5 cursor-pointer group shrink-0 transition-opacity ${
                scrolled ? 'opacity-100' : 'md:opacity-0 md:pointer-events-none lg:w-36'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-[#c6f362] text-[#07150e] flex items-center justify-center font-black text-xs tracking-wider shadow-[0_0_18px_rgba(145,205,42,0.42)] group-hover:scale-105 transition-transform">
                BB
              </div>
              <span className="text-base font-black tracking-[0.16em] text-[#0b2217] dark:text-white uppercase whitespace-nowrap">
                BOZRO<span className="text-[#4a8516] dark:text-[#c6f362]">BUY</span>
              </span>
            </button>

            {/* Signature Floating Liquid-Glass Pill Nav (Desktop) */}
            <nav className="hidden md:flex items-center liquid-pill-nav rounded-full p-1.5 gap-0.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={`relative px-4 py-2 rounded-full text-xs lg:text-[13px] font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'text-[#eef5f0]'
                        : 'text-[#163022]/85 hover:text-[#081710]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#0b1f16] shadow-[0_6px_18px_-4px_rgba(7,21,14,0.65)]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {item.id === 'home' && <Home className="w-3.5 h-3.5" />}
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Right Icon Controls */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:w-44 shrink-0">
              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2.5 rounded-full text-[#1d3b2c] hover:text-[#3f7a12] hover:bg-[#0b2217]/[0.06] dark:text-[#eef5f0]/85 dark:hover:text-[#c6f362] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#0b2217]/10 dark:hover:border-white/10 transition-all cursor-pointer"
                title="Search gadgets"
                aria-label="Search gadgets"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={onToggleDarkTheme}
                className="p-2.5 rounded-full text-[#1d3b2c] hover:text-[#3f7a12] hover:bg-[#0b2217]/[0.06] dark:text-[#eef5f0]/85 dark:hover:text-[#c6f362] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#0b2217]/10 dark:hover:border-white/10 transition-all cursor-pointer"
                title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkTheme ? (
                  <Sun className="w-[18px] h-[18px] text-[#c6f362]" />
                ) : (
                  <Moon className="w-[18px] h-[18px] text-[#285414]" />
                )}
              </button>

              {/* Account Button */}
              <button
                onClick={() => setIsUserAuthOpen(true)}
                className={`relative p-2.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer border ${
                  currentUser
                    ? 'bg-[#c6f362]/30 border-[#5a941a]/40 text-[#22470b] dark:bg-[#c6f362]/15 dark:border-[#c6f362]/40 dark:text-[#c6f362]'
                    : 'border-transparent text-[#1d3b2c] hover:text-[#3f7a12] hover:bg-[#0b2217]/[0.06] dark:text-[#eef5f0]/85 dark:hover:text-[#c6f362] dark:hover:bg-white/[0.08]'
                }`}
                title={currentUser ? currentUser.name : 'Account Sign In'}
              >
                <User className="w-[18px] h-[18px]" />
                {currentUser && (
                  <span className="text-[11px] font-bold hidden xl:inline max-w-[64px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                )}
              </button>

              {/* Cart Bag Button with Volt Lime Count Badge */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 rounded-full text-[#0b2217] hover:text-[#3f7a12] hover:bg-[#0b2217]/[0.06] dark:text-[#eef5f0] dark:hover:text-[#c6f362] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#0b2217]/10 dark:hover:border-white/10 transition-all cursor-pointer"
                aria-label="Open shopping cart"
              >
                <ShoppingBag className="w-5 h-5" />
                <motion.span
                  key={totalCartItems}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#c6f362] text-[#07150e] text-[10px] font-black flex items-center justify-center shadow-[0_0_12px_rgba(130,190,34,0.65)] dark:shadow-[0_0_12px_rgba(198,243,98,0.75)]"
                >
                  {totalCartItems}
                </motion.span>
              </button>
            </div>
          </div>

          {/* Liquid-Glass Search Popover */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="relative mt-3 max-w-xl mx-auto"
              >
                <div className="liquid-glass-strong rounded-2xl p-2 flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#4a8516] dark:text-[#c6f362] ml-2.5 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search headphones, smartphones, smartwatches..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-sm text-[#0b2217] dark:text-white placeholder-[#536d5e] dark:placeholder-[#96ada0] py-2 focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    className="p-1.5 rounded-xl text-[#536d5e] hover:text-[#0b2217] hover:bg-[#0b2217]/[0.07] dark:text-[#96ada0] dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {filteredSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 liquid-glass-strong rounded-2xl py-2 z-50 max-h-72 overflow-y-auto">
                    {filteredSuggestions.map((prod) => (
                      <button
                        key={prod.id}
                        onClick={() => {
                          onSelectProduct(prod);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#0b2217]/[0.05] dark:hover:bg-white/[0.07] transition-colors text-left cursor-pointer"
                      >
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-11 h-11 object-cover rounded-xl border border-[#0b2217]/10 dark:border-white/10"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#0b2217] dark:text-white truncate">
                            {prod.name}
                          </p>
                          <p className="text-xs text-[#3f7a12] dark:text-[#c6f362] font-bold">
                            ৳{prod.price.toLocaleString()}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Bottom Icon Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden px-2.5 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none"
      >
        <div className="pointer-events-auto liquid-glass-strong rounded-[24px] p-1.5 flex items-center justify-around shadow-[0_14px_38px_-10px_rgba(10,31,21,0.28)] dark:shadow-[0_18px_46px_-8px_rgba(0,0,0,0.85)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-[18px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#07150e]'
                    : 'text-[#355242] hover:text-[#0b2217] dark:text-[#9cb3a6] dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobileBottomNavPill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-[18px] bg-[#c6f362] shadow-[0_6px_18px_-4px_rgba(145,205,42,0.6)]"
                  />
                )}
                <Icon className="relative z-10 w-[19px] h-[19px]" />
                <span className="relative z-10 text-[10px] font-bold leading-tight tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
