import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, ShieldCheck, Truck, ArrowUpRight } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 dark:bg-black/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative liquid-glass-strong rounded-[30px] max-w-4xl w-full overflow-hidden z-10 grid grid-cols-1 md:grid-cols-2 border border-[#0b2217]/12 dark:border-white/15"
          >
            {/* Left Product Image */}
            <div className="relative bg-[#e3eee5] dark:bg-[#081710] h-72 md:h-full min-h-[300px] overflow-hidden">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06110c]/75 via-transparent to-transparent" />
              <span
                className={`absolute bottom-4 left-4 text-[11px] font-black px-3 py-1.5 rounded-full backdrop-blur-md border ${
                  product.stock > 0
                    ? 'bg-[#0b2217]/75 border-[#c6f362]/50 text-[#c6f362]'
                    : 'bg-rose-950/80 border-rose-400/50 text-rose-200'
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock})`
                  : 'Out of Stock'}
              </span>
            </div>

            {/* Right Info */}
            <div className="p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto text-[#0b2217] dark:text-white">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-[#3a7012] dark:text-[#c6f362] uppercase tracking-[0.22em]">
                    {product.category}
                  </span>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full text-[#4f6b5b] hover:text-[#0b2217] hover:bg-[#0b2217]/[0.06] dark:text-[#96ada0] dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  {product.name}
                </h2>

                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-[#3a7012] dark:text-[#c6f362]">
                    ৳{product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-base text-[#6a8275] dark:text-[#7e9689] line-through">
                      ৳{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#365444] dark:text-[#b8cbc0] leading-relaxed">
                  {product.description}
                </p>

                {/* Quick Trust Strip */}
                <div className="flex flex-wrap gap-3 text-[11px] text-[#1e3d2d] dark:text-[#d3e2d9]">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b2217]/[0.05] dark:bg-white/[0.06] border border-[#0b2217]/10 dark:border-white/10">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" /> Official Warranty
                  </span>
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b2217]/[0.05] dark:bg-white/[0.06] border border-[#0b2217]/10 dark:border-white/10">
                    <Truck className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" /> Fast BD Delivery
                  </span>
                </div>

                {/* Specs */}
                {product.specs && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-[11px] font-extrabold text-[#3a7012] dark:text-[#c6f362] uppercase tracking-[0.2em]">
                      Key Specifications
                    </h4>
                    <div className="bg-[#0b2217]/[0.04] dark:bg-white/[0.04] rounded-2xl p-4 space-y-2 border border-[#0b2217]/10 dark:border-white/10 text-xs">
                      {Object.entries(product.specs).map(([key, val]) => (
                        <div
                          key={key}
                          className="flex justify-between gap-4 py-1.5 border-b border-[#0b2217]/10 dark:border-white/[0.07] last:border-0"
                        >
                          <span className="text-[#4f6b5b] dark:text-[#96ada0] font-medium">{key}</span>
                          <span className="font-bold text-[#0b2217] dark:text-white text-right">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-6 mt-6 border-t border-[#0b2217]/10 dark:border-white/10 flex items-center gap-3">
                <button
                  onClick={() => {
                    onAddToCart(product);
                    onClose();
                  }}
                  disabled={product.stock === 0}
                  className={`flex-1 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all border cursor-pointer ${
                    product.stock === 0
                      ? 'bg-[#0b2217]/5 border-[#0b2217]/10 text-slate-400 dark:bg-white/5 dark:border-white/10 dark:text-slate-500 cursor-not-allowed'
                      : 'bg-[#0b2217]/[0.06] border-[#0b2217]/15 text-[#0b2217] hover:bg-[#0b2217]/[0.1] dark:bg-white/[0.08] dark:border-white/20 dark:text-white dark:hover:bg-white/[0.14]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-[#3f7a12] dark:text-[#c6f362]" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={() => {
                    if (product.buyNowUrl && product.buyNowUrl.trim() !== '') {
                      window.open(product.buyNowUrl, '_blank');
                    } else {
                      onBuyNow(product);
                    }
                    onClose();
                  }}
                  disabled={product.stock === 0}
                  className={`flex-1 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                    product.stock === 0
                      ? 'bg-[#0b2217]/5 text-slate-400 dark:bg-white/5 dark:text-slate-500 cursor-not-allowed'
                      : 'btn-lime'
                  }`}
                >
                  <span>Buy Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
