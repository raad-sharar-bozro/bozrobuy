import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 dark:bg-black/65 backdrop-blur-md"
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-screen max-w-md liquid-glass-strong border-l border-[#0b2217]/12 dark:border-white/15 shadow-2xl flex flex-col text-[#0b2217] dark:text-white"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#0b2217]/10 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#c6f362]/30 dark:bg-[#c6f362]/15 border border-[#5a941a]/35 dark:border-[#c6f362]/35 flex items-center justify-center text-[#2e660c] dark:text-[#c6f362]">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0b2217] dark:text-white">Your Cart</h2>
                    <p className="text-xs text-[#4f6b5b] dark:text-[#96ada0]">
                      {cart.length} {cart.length === 1 ? 'item' : 'unique items'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full text-[#4f6b5b] hover:text-[#0b2217] hover:bg-[#0b2217]/[0.06] dark:text-[#96ada0] dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
                {cart.length > 0 ? (
                  cart.map((item) => (
                    <motion.div
                      key={item.product.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className="flex gap-4 p-3.5 rounded-2xl bg-white/75 dark:bg-white/[0.045] border border-[#0b2217]/10 dark:border-white/10 items-center"
                    >
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-xl shrink-0 border border-[#0b2217]/10 dark:border-white/10"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[#0b2217] dark:text-white truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-[#3a7012] dark:text-[#c6f362] font-extrabold mt-0.5">
                          ৳{item.product.price.toLocaleString()}
                        </p>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2 bg-[#0b2217]/[0.06] dark:bg-black/35 rounded-full border border-[#0b2217]/12 dark:border-white/15 px-2 py-1">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, -1)}
                              className="text-[#355242] hover:text-[#3f7a12] dark:text-[#b8cbc0] dark:hover:text-[#c6f362] p-1 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold w-5 text-center text-[#0b2217] dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, 1)}
                              className="text-[#355242] hover:text-[#3f7a12] dark:text-[#b8cbc0] dark:hover:text-[#c6f362] p-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-[#546e5f] hover:text-rose-500 dark:text-[#96ada0] dark:hover:text-rose-400 p-2 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 space-y-4">
                    <div className="w-20 h-20 rounded-full bg-[#c6f362]/25 dark:bg-[#c6f362]/10 border border-[#5a941a]/30 dark:border-[#c6f362]/25 text-[#2e660c] dark:text-[#c6f362] flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-9 h-9" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0b2217] dark:text-white">
                      Your cart is empty
                    </h3>
                    <p className="text-xs text-[#4f6b5b] dark:text-[#96ada0] max-w-xs mx-auto">
                      Explore our next-gen tech collection and add your favorites.
                    </p>
                  </div>
                )}
              </div>

              {/* Footer & Checkout */}
              {cart.length > 0 && (
                <div className="p-6 border-t border-[#0b2217]/10 dark:border-white/10 bg-white/60 dark:bg-black/25 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-[#365444] dark:text-[#b8cbc0]">
                      <span>Subtotal</span>
                      <span className="font-bold text-[#0b2217] dark:text-white">
                        ৳{subtotal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#4f6b5b] dark:text-[#96ada0]">
                      <span>Shipping</span>
                      <span>Dhaka ৳80 / Outside ৳150</span>
                    </div>
                    <div className="pt-3 border-t border-[#0b2217]/10 dark:border-white/10 flex justify-between text-base font-black text-[#0b2217] dark:text-white">
                      <span>Estimated Total</span>
                      <span className="text-[#3a7012] dark:text-[#c6f362]">
                        ৳{subtotal.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      onProceedToCheckout();
                    }}
                    className="btn-lime w-full py-4 rounded-full font-black text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-3 cursor-pointer"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
