'use client';

import { useCartStore } from '@/lib/store';
import { ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function FloatingCartAction() {
  const { totalItems, totalPrice, openCart } = useCartStore();

  const count = totalItems();
  
  if (count === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 safe-bottom z-40 pointer-events-none flex justify-center pb-6">
      <AnimatePresence>
        <motion.button
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          onClick={openCart}
          className="pointer-events-auto shadow-float bg-surface-900 text-white rounded-[2rem] px-6 py-4 flex items-center gap-4 hover:bg-black active:scale-[0.98] transition-all"
        >
          <div className="relative">
            <ShoppingBag size={24} />
            <motion.div
              key={count}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-surface-900"
            >
              {count}
            </motion.div>
          </div>
          
          <div className="w-[1px] h-8 bg-surface-600 mx-2" />
          
          <div className="font-bold text-[17px] tracking-tight">
            {new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 }).format(totalPrice())}
          </div>
        </motion.button>
      </AnimatePresence>
    </div>
  );
}
