import React from 'react';
import { ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../types';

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
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Top Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
        {discountPercent > 0 && (
          <span className="bg-pink-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-md">
            -{discountPercent}% OFF
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-slate-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
            Out of Stock
          </span>
        )}
      </div>

      {/* Product Image Container */}
      <div
        onClick={() => onSelectProduct(product)}
        className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="px-4 py-2 rounded-xl bg-white/95 backdrop-blur-md text-slate-900 text-xs font-bold shadow-lg flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-600" /> Quick View
          </span>
        </div>
      </div>

      {/* Product Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-xs text-slate-400 mb-1 font-medium">{product.category}</p>

          <h3
            onClick={() => onSelectProduct(product)}
            className="text-lg font-bold text-slate-900 dark:text-white hover:text-indigo-600 cursor-pointer transition-colors line-clamp-1"
          >
            {product.name}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              ৳{product.price.toLocaleString()}
            </span>
            {product.originalPrice && (
              <span className="block text-xs text-slate-400 line-through">
                ৳{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              className={`p-2.5 rounded-xl transition-all ${
                product.stock === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white shadow-sm'
              }`}
              title="Add to Cart"
            >
              <ShoppingBag className="w-5 h-5" />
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
              className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                product.stock === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-indigo-500/30 hover:scale-105 active:scale-95'
              }`}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
