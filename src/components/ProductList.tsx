import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ArrowUpDown, SlidersHorizontal } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../data/products';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: Product[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  selectedCategory,
  setSelectedCategory,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
  searchQuery,
  setSearchQuery,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high'>(
    'featured'
  );

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All Products' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#3a7012] dark:text-[#c6f362] mb-2">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Bozro Collection
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#0b2217] dark:text-white tracking-tight">
            {selectedCategory}
          </h1>
          <p className="text-[#4f6b5b] dark:text-[#96ada0] mt-1 text-sm">
            Showing {sortedProducts.length} authentic tech products in BDT
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative min-w-[220px] flex-1 sm:flex-none">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#3f7a12] dark:text-[#c6f362]" />
            <input
              type="text"
              placeholder="Filter gadgets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full liquid-glass rounded-full text-[#0b2217] dark:text-white placeholder-[#536d5e] dark:placeholder-[#96ada0] text-sm pl-10 pr-4 py-2.5 focus:outline-none focus:border-[#5a941a] dark:focus:border-[#c6f362]/60"
            />
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 liquid-glass rounded-full px-4 py-2.5">
            <ArrowUpDown className="w-4 h-4 text-[#3f7a12] dark:text-[#c6f362]" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-low' | 'price-high')
              }
              className="bg-transparent text-[#0b2217] dark:text-white text-sm font-semibold focus:outline-none cursor-pointer"
            >
              <option value="featured" className="bg-white text-[#0b2217] dark:bg-[#081710] dark:text-white">
                Sort: Featured
              </option>
              <option value="price-low" className="bg-white text-[#0b2217] dark:bg-[#081710] dark:text-white">
                Price: Low to High
              </option>
              <option value="price-high" className="bg-white text-[#0b2217] dark:bg-[#081710] dark:text-white">
                Price: High to Low
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Liquid-Glass Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'text-[#07150e]'
                  : 'text-[#1d3b2c] hover:text-[#0b2217] border border-[#0b2217]/12 bg-white/70 dark:text-[#d3e2d9] dark:hover:text-white dark:border-white/10 dark:bg-white/[0.04]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shopCategoryPill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#c6f362] shadow-[0_0_20px_rgba(145,205,42,0.4)]"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {sortedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedProducts.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{
                duration: 0.5,
                delay: (idx % 4) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <ProductCard
                product={product}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
                onSelectProduct={onSelectProduct}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 liquid-glass rounded-3xl">
          <p className="text-xl font-black text-[#0b2217] dark:text-white">No products found</p>
          <p className="text-sm text-[#4f6b5b] dark:text-[#96ada0] mt-2">
            Try adjusting your search query or selecting a different category.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All Products');
              setSearchQuery('');
            }}
            className="btn-lime mt-6 px-7 py-3 rounded-full font-black text-xs uppercase tracking-wider cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
