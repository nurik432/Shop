'use client';

import { Search } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeroSectionProps {
  onSearch: (term: string) => void;
}

export function HeroSection({ onSearch }: HeroSectionProps) {
  return (
    <div className="pt-6 pb-4">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-2xl font-black tracking-tight mb-1">Доставка за 15 минут</h1>
          <p className="text-surface-500 text-sm font-medium">Свежие продукты к вашему столу</p>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative"
      >
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search size={20} className="text-primary-500" strokeWidth={2.5} />
        </div>
        <input
          type="text"
          placeholder="Найти товары..."
          onChange={(e) => onSearch(e.target.value)}
          className="w-full bg-white shadow-sm h-14 pl-12 pr-4 rounded-[2rem] border-none text-base placeholder:text-surface-400 focus:ring-2 focus:ring-primary-100 transition-all font-medium"
        />
      </motion.div>
    </div>
  );
}
