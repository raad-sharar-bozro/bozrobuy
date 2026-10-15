import React from 'react';
import { ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import { ActivePage } from '../types';

interface InfoPagesModalProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  contactPhone: string;
  contactEmail: string;
  contactLocation: string;
}

export const InfoPagesModal: React.FC<InfoPagesModalProps> = ({
  activePage,
  setActivePage,
  contactPhone,
  contactEmail,
  contactLocation,
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => setActivePage('home')}
        className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-6 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 text-slate-900 dark:text-white">
        {activePage === 'about' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight">About Bozro Buy</h1>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base">
              Welcome to <span className="font-bold text-indigo-600 dark:text-indigo-400">Bozro Buy</span>, Bangladesh’s premier destination for high-end technology, smartphones, audio gear, and smart living accessories. Founded with a vision to deliver futuristic innovation right to your doorstep, we pride ourselves on authenticity, competitive BDT pricing, and exceptional customer support.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg mb-1">100% Authentic</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Official manufacturer warranty on all tech products.</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg mb-1">Fast Delivery</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Rapid shipping across all 64 districts in Bangladesh.</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg mb-1">Secure Pay</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">bKash, Nagad, and Cash on Delivery supported.</p>
              </div>
            </div>
          </div>
        )}

        {activePage === 'contact' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight">Contact Us</h1>
            <p className="text-slate-600 dark:text-slate-300 text-base">
              Have questions about an order or product? Our support team is here for you 24/7.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
              <div className="flex items-start gap-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Hotline</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono break-all">{contactPhone}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Email Support</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-all">{contactEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-pink-950 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Headquarters</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{contactLocation}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePage === 'policy' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight">Privacy Policy</h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              At Bozro Buy, we protect your personal information with strict security standards. When you place an order or create an account, we collect necessary contact and delivery details exclusively to fulfill your order and provide customer service. We never share or sell your data to third parties.
            </p>
          </div>
        )}

        {activePage === 'terms' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight">Terms and Conditions</h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              By accessing and placing an order with Bozro Buy, you agree to abide by our terms. All prices are listed in Bangladeshi Taka (BDT) and include applicable taxes. Orders paid via bKash or Nagad require correct Transaction IDs (TrxID) for verification.
            </p>
          </div>
        )}

        {activePage === 'shipping' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight">Shipping & Return Policy</h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              We ship nationwide across Bangladesh. Delivery inside Dhaka takes 2-3 business days (Fee: ৳80), while outside Dhaka takes 3-5 business days (Fee: ৳150). Returns are accepted within 7 days of delivery for factory defective or damaged items in original packaging.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
