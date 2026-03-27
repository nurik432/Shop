'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/lib/store';
import { formatPrice, getStrapiMedia } from '@/lib/utils';
import { useEffect } from 'react';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, totalPrice } = useCartStore();
  const router = useRouter();

  // Prevent scroll when drawer is open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const handleCheckout = () => {
    closeCart();
    router.push('/checkout');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer (slides from right on desktop, bottom on mobile) */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-md h-[85vh] lg:h-full mt-auto lg:mt-0 bg-background rounded-t-[2rem] lg:rounded-none lg:rounded-l-[2rem] shadow-drawer flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4 bg-background z-10">
              <h2 className="text-2xl font-bold tracking-tight">Корзина</h2>
              <button
                onClick={closeCart}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-100 hover:bg-surface-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 pb-24">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                   <div className="w-24 h-24 bg-surface-100 rounded-full flex items-center justify-center mb-2">
                     <Search size={40} className="text-surface-300" />
                   </div>
                  <h3 className="text-xl font-semibold">Ваша корзина пуста</h3>
                  <p className="text-surface-500 max-w-[250px]">
                    Добавьте товары, чтобы совершить заказ
                  </p>
                  <button onClick={closeCart} className="btn-primary mt-4">
                    Перейти к покупкам
                  </button>
                </div>
              ) : (
                <ul className="space-y-6">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4">
                      <div className="w-20 h-20 relative rounded-2xl bg-surface-100 overflow-hidden shrink-0">
                        <Image
                          src={getStrapiMedia(item.image)}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 flex flex-col pt-1">
                        <h4 className="font-semibold text-[15px] leading-tight mb-1">{item.name}</h4>
                        <div className="text-primary font-bold mt-auto mb-2">
                          {formatPrice(item.price)}
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center bg-surface-100 rounded-full">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 flex items-center justify-center text-surface-600 active:scale-90"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-6 text-center font-medium text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 flex items-center justify-center text-surface-600 active:scale-90"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer / Checkout Button */}
            {items.length > 0 && (
              <div className="absolute bottom-0 left-0 right-0 p-6 pt-4 bg-gradient-to-t from-background via-background to-transparent pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                <button
                  onClick={handleCheckout}
                  className="w-full btn-primary py-4 flex items-center justify-between group shadow-float animate-press"
                >
                  <span className="flex flex-col items-start gap-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary-100">Итого</span>
                    <span className="text-xl font-bold">{formatPrice(totalPrice())}</span>
                  </span>
                  <span className="flex items-center gap-2 font-semibold">
                    Оформить
                    <span className="bg-white/20 rounded-full p-1 group-hover:bg-white/30 transition-colors">
                      <ChevronRight size={18} />
                    </span>
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
