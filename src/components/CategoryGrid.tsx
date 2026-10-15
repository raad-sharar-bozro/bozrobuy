import React from 'react';
import { Smartphone, Headphones, Laptop, Watch, Gamepad2, Home } from 'lucide-react';
import { CATEGORIES } from '../data/products';

interface CategoryGridProps {
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  setActivePage: (page: 'shop') => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  selectedCategory,
  setSelectedCategory,
  setActivePage,
}) => {
  const categoryData = [
    {
      name: 'Smartphones & Accessories',
      icon: Smartphone,
      color: 'from-blue-500 to-indigo-600',
      bg: 'bg-blue-50',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Audio & Headphones',
      icon: Headphones,
      color: 'from-purple-500 to-pink-600',
      bg: 'bg-purple-50',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Computer Accessories',
      icon: Laptop,
      color: 'from-indigo-500 to-blue-600',
      bg: 'bg-indigo-50',
      image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Smart Gadgets',
      icon: Watch,
      color: 'from-pink-500 to-rose-600',
      bg: 'bg-pink-50',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Gaming Accessories',
      icon: Gamepad2,
      color: 'from-violet-500 to-purple-600',
      bg: 'bg-violet-50',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=400',
    },
    {
      name: 'Smart Home Devices',
      icon: Home,
      color: 'from-emerald-500 to-teal-600',
      bg: 'bg-emerald-50',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400',
    },
  ];

  return (
    <section className="py-16 bg-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Explore Featured Categories
          </h2>
          <p className="text-slate-600 mt-2 text-base">
            Handcrafted selection of cutting-edge technology designed to elevate your everyday life.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryData.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.name;

            return (
              <div
                key={cat.name}
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setActivePage('shop');
                }}
                className={`group relative overflow-hidden rounded-3xl p-6 cursor-pointer border transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/50 shadow-xl'
                    : 'border-slate-100 bg-white shadow-md'
                }`}
              >
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-20 transition-opacity">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>

                <div className="relative z-10 flex items-center justify-between">
                  <div className="space-y-3">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${cat.color} flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Explore latest models & accessories →
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
