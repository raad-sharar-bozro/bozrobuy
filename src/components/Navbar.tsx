import React, { useState } from 'react';
import { ShoppingBag, Search, Menu, X, Sparkles, Sun, Moon, User } from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredSuggestions = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-indigo-100/60 dark:border-slate-800 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Animated Premium Logo */}
          <div
            onClick={() => setActivePage('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-2xl blur-md opacity-70 group-hover:opacity-100 animate-pulse transition-opacity" />
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xl group-hover:scale-105 transition-transform">
                <span className="font-black text-xl tracking-wider">BB</span>
              </div>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent tracking-tight whitespace-nowrap">
                Bozro Buy
              </span>
              <span className="block text-[9px] sm:text-[10px] uppercase tracking-widest text-indigo-500 font-extrabold -mt-1 whitespace-nowrap">
                ✦ Future Tech
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {[
              { id: 'home', label: 'Home' },
              { id: 'shop', label: 'Shop' },
              { id: 'categories', label: 'Categories' },
              { id: 'deals', label: 'Deals' },
              { id: 'about', label: 'About' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id as ActivePage)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activePage === item.id
                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-50/80 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Search bar & Actions */}
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative hidden lg:block w-64">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search gadgets, audio..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  className="w-full bg-slate-100/80 dark:bg-slate-800 dark:text-white placeholder-slate-400 text-sm pl-10 pr-4 py-2.5 rounded-xl border border-transparent focus:border-indigo-300 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
              </div>

              {/* Suggestions dropdown */}
              {searchFocused && filteredSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 dark:border-slate-800 rounded-2xl shadow-xl border border-slate-100 py-2 z-50 max-h-80 overflow-y-auto">
                  {filteredSuggestions.map((prod) => (
                    <div
                      key={prod.id}
                      onMouseDown={() => {
                        onSelectProduct(prod);
                        setSearchQuery('');
                      }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-indigo-50/60 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-10 h-10 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                          {prod.name}
                        </p>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                          ৳{prod.price.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dark Theme Toggle */}
            <button
              onClick={onToggleDarkTheme}
              className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDarkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            >
              {isDarkTheme ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
            </button>

            {/* User Account Button */}
            <button
              onClick={() => setIsUserAuthOpen(true)}
              className={`relative p-2.5 rounded-xl transition-colors flex items-center gap-1.5 ${
                currentUser
                  ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={currentUser ? currentUser.name : 'Account Sign In'}
            >
              <User className="w-5 h-5" />
              {currentUser && <span className="text-xs hidden sm:inline">{currentUser.name.split(' ')[0]}</span>}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="text-sm font-bold hidden sm:inline">Cart</span>
              {totalCartItems > 0 && (
                <span className="w-5 h-5 bg-white text-indigo-600 rounded-full text-xs font-black flex items-center justify-center shadow-md">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-b border-slate-100 dark:border-slate-800 px-4 pt-2 pb-6 space-y-2 shadow-2xl animate-fadeIn">
          <div className="mb-4 pt-2">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 dark:text-white text-sm pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          {[
            { id: 'home', label: 'Home' },
            { id: 'shop', label: 'Shop All Products' },
            { id: 'categories', label: 'Categories' },
            { id: 'deals', label: 'Special Deals' },
            { id: 'about', label: 'About Us' },
            { id: 'contact', label: 'Contact Us' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id as ActivePage);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-all ${
                activePage === item.id
                  ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
