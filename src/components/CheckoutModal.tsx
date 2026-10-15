import React, { useState } from 'react';
import { X, ShieldCheck, CheckCircle2, Truck, CreditCard } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onOrderPlaced: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cart,
  onOrderPlaced,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState<'dhaka' | 'outside_dhaka'>('dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'cod'>('cod');
  const [transactionId, setTransactionId] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingCost = area === 'dhaka' ? 80 : 150;
  const totalAmount = subtotal + shippingCost;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !phone || !address) {
      alert('Please fill in all required delivery details.');
      return;
    }
    if ((paymentMethod === 'bkash' || paymentMethod === 'nagad') && !transactionId) {
      alert('Please enter your Mobile Wallet Transaction ID (TrxID).');
      return;
    }

    const newOrder: Order = {
      id: 'BZ-' + Math.floor(100000 + Math.random() * 900000),
      items: [...cart],
      customerName,
      phone,
      address,
      area,
      shippingCost,
      paymentMethod,
      transactionId: paymentMethod !== 'cod' ? transactionId : '',
      totalAmount,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    onOrderPlaced(newOrder);
    setCompletedOrder(newOrder);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden z-10 animate-scaleUp">
        {completedOrder ? (
          <div className="p-8 sm:p-12 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Order Placed Successfully! 🎉
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Thank you for shopping with <span className="font-bold text-indigo-600">Bozro Buy</span>. Your order ID is <span className="font-mono font-bold text-slate-900">{completedOrder.id}</span>.
              </p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl text-left space-y-2 border border-slate-100 max-w-md mx-auto">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Customer:</span>
                <span className="font-bold text-slate-800">{completedOrder.customerName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Phone:</span>
                <span className="font-bold text-slate-800">{completedOrder.phone}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Payment:</span>
                <span className="font-bold uppercase text-indigo-600">{completedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900">Total Amount:</span>
                <span className="font-black text-indigo-600">৳{completedOrder.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setCompletedOrder(null);
                onClose();
              }}
              className="px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold text-base shadow-xl hover:bg-indigo-700 transition-all"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 border-b border-slate-100 bg-gradient-to-r from-indigo-50/50 to-purple-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Secure Checkout</h2>
                  <p className="text-xs text-slate-500">Bozro Buy Bangladesh</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handlePlaceOrder} className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tanvir Ahmed"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Delivery Address *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="House, Road, Area, Thana..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Delivery Area *</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="dhaka">Inside Dhaka (Shipping ৳80)</option>
                    <option value="outside_dhaka">Outside Dhaka (Shipping ৳150)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Payment Method *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="cod">Cash on Delivery (COD)</option>
                    <option value="bkash">bKash Merchant (Send Money)</option>
                    <option value="nagad">Nagad Personal (Send Money)</option>
                  </select>
                </div>
              </div>

              {paymentMethod !== 'cod' && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                  <p className="text-xs font-bold text-indigo-900">
                    Please send <span className="text-pink-600">৳{totalAmount.toLocaleString()}</span> to our Merchant Account: <span className="font-mono font-black">01888-999888</span> ({paymentMethod.toUpperCase()}) and enter your TrxID below:
                  </p>
                  <input
                    type="text"
                    required
                    placeholder="Enter Transaction ID (e.g. 9N74K29L)"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="w-full bg-white border border-indigo-200 rounded-xl px-4 py-2.5 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Order summary box */}
              <div className="bg-slate-50 p-4 rounded-2xl space-y-2 border border-slate-200 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="font-bold">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Cost</span>
                  <span className="font-bold">৳{shippingCost}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-black text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-indigo-600">৳{totalAmount.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-base shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <span>Confirm Order (৳{totalAmount.toLocaleString()})</span>
                <ShieldCheck className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
