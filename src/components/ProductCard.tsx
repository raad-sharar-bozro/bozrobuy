import React from 'react';
import { ShoppingBag, Eye, ArrowUpRight } from 'lucide-react';
import { Product } from '../types';
import { LiquidTiltCard } from './MotionEffects';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
}) => {
  const discountPercent = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  return (
    <LiquidTiltCard
      intensity={6}
      className="liquid-glass-card rounded-[26px] flex flex-col overflow-hidden group h-full"
    >
      {/* Top Floating Badges */}
      <div className="absolute top-3.5 left-3.5 z-20 flex flex-col gap-1.5 pointer-events-none">
        {discountPercent > 0 && (
          <span className="bg-[#c6f362] text-[#07150e] text-[10px] font-black px-2.5 py-1 rounded-full shadow-[0_6px_18px_rgba(145,205,42,0.35)] uppercase tracking-wider">
            -{discountPercent}% OFF
          </span>
        )}
        {product.isFeatured && discountPercent === 0 && (
          <span className="bg-[#0b2217]/75 dark:bg-white/15 backdrop-blur-md border border-white/25 text-[#d9f599] text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
            Featured
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="bg-amber-400/95 text-[#07150e] text-[10px] font-black px-2.5 py-1 rounded-full">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-black/75 backdrop-blur-md border border-white/15 text-slate-200 text-[10px] font-bold px-2.5 py-1 rounded-full">
            Out of Stock
          </span>
        )}
      </div>

      {/* Product Image Aperture */}
      <div
        onClick={() => onSelectProduct(product)}
        className="relative h-56 sm:h-60 overflow-hidden bg-[#dce9de] dark:bg-[#081710] cursor-pointer m-2.5 mb-0 rounded-[20px]"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050f0a]/55 dark:from-[#050f0a]/80 via-transparent to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/25 backdrop-blur-[2px]">
          <span className="px-4 py-2 rounded-full bg-white/95 text-[#0b2217] dark:bg-[#0b2217]/90 dark:text-white border border-black/10 dark:border-white/15 text-xs font-bold flex items-center gap-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-300 shadow-lg">
            <Eye className="w-3.5 h-3.5 text-[#3f7a12] dark:text-[#c6f362]" />
            Quick View
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 pt-4 flex-1 flex flex-col justify-between relative z-20">
        <div>
          <p className="text-[11px] text-[#436352] dark:text-[#9eb5a8] font-semibold uppercase tracking-[0.14em] mb-1.5">
            {product.category.split(' & ')[0]}
          </p>

          <h3
            onClick={() => onSelectProduct(product)}
            className="text-base sm:text-[17px] font-bold text-[#0b2217] dark:text-white hover:text-[#3f7a12] dark:hover:text-[#c6f362] cursor-pointer transition-colors line-clamp-1 leading-snug"
          >
            {product.name}
          </h3>

          <p className="text-xs text-[#4f6b5b] dark:text-[#96ada0] mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Footer Price + Actions */}
        <div className="pt-4 mt-4 border-t border-[#0b2217]/10 dark:border-white/[0.08] flex items-center justify-between gap-2">
          <div>
            <span className="text-lg sm:text-xl font-black text-[#0b2217] dark:text-white tracking-tight">
              ৳{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="block text-[11px] text-[#6a8275] dark:text-[#7f968a] line-through">
                ৳{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              className={`p-2.5 rounded-full transition-all cursor-pointer border ${
                product.stock === 0
                  ? 'bg-[#0b2217]/5 border-[#0b2217]/10 text-slate-400 dark:bg-white/5 dark:border-white/10 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-[#0b2217]/[0.05] border-[#0b2217]/12 text-[#0b2217] hover:bg-[#c6f362]/30 hover:border-[#5a941a]/45 hover:text-[#21450b] dark:bg-white/[0.07] dark:border-white/15 dark:text-[#eef5f0] dark:hover:bg-[#c6f362]/15 dark:hover:border-[#c6f362]/50 dark:hover:text-[#c6f362]'
              }`}
              title="Add to Cart"
              aria-label="Add to Cart"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (product.buyNowUrl && product.buyNowUrl.trim() !== '') {
                  window.open(product.buyNowUrl, '_blank');
                } else {
                  onBuyNow(product);
                }
              }}
              disabled={product.stock === 0}
              className={`px-4 py-2.5 rounded-full font-black text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer ${
                product.stock === 0
                  ? 'bg-[#0b2217]/5 text-slate-400 dark:bg-white/5 dark:text-slate-500 cursor-not-allowed'
                  : 'btn-lime'
              }`}
            >
              <span>Buy</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </LiquidTiltCard>
  );
};
