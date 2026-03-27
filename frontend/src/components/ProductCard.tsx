'use client';

import Image from 'next/image';
import { Minus, Plus } from 'lucide-react';
import { Product } from '@/lib/api';
import { useCartStore } from '@/lib/store';
import { formatPrice, getStrapiMedia } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, incrementItem, decrementItem, getItemQuantity } = useCartStore();
  
  const quantity = getItemQuantity(product.documentId);
  const isOutOfStock = product.stock <= 0;
  
  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem({
      id: product.documentId,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image?.[0]?.url,
    });
  };

  return (
    <div className="card flex flex-col p-4 relative h-full">
      {/* Image container */}
      <div className="relative w-full aspect-square bg-surface-100 rounded-2xl overflow-hidden mb-3">
        <Image
          src={getStrapiMedia(product.image?.[0]?.url)}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 33vw"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-surface-800 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Нет в наличии
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1">
        <div className="text-sm text-surface-500 mb-1 leading-none line-clamp-1">
          {product.category?.name || 'Другое'}
        </div>
        <h3 className="font-semibold text-foreground text-[15px] leading-tight mb-2 line-clamp-2">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-xs text-surface-500 line-clamp-2 mb-3 mt-auto">
            {product.description}
          </p>
        )}
      </div>

      {/* Add/Counter Button Area */}
      <div className="mt-3 flex items-center justify-between">
        <div className="font-bold text-[17px] tracking-tight text-foreground">
          {formatPrice(product.price)}
        </div>

        <div className="h-9 relative w-24">
          <AnimatePresence mode="wait">
            {quantity > 0 ? (
              <motion.div
                key="counter"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 flex items-center justify-between bg-primary-100 rounded-full px-1"
              >
                <button
                  onClick={() => decrementItem(product.documentId)}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-white text-primary-600 shadow-sm active:scale-90 transition-transform"
                >
                  <Minus size={16} strokeWidth={2.5} />
                </button>
                <motion.span 
                  key={quantity}
                  initial={{ y: -5, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="font-bold text-sm select-none"
                >
                  {quantity}
                </motion.span>
                <button
                  onClick={() => incrementItem(product.documentId)}
                  disabled={quantity >= product.stock}
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-primary text-white shadow-sm active:scale-90 transition-transform disabled:opacity-50"
                >
                  <Plus size={16} strokeWidth={2.5} />
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="add"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={handleAdd}
                disabled={isOutOfStock}
                className="absolute right-0 top-0 bottom-0 w-12 flex items-center justify-center bg-surface-100 text-surface-900 rounded-full hover:bg-surface-200 active:scale-95 transition-all disabled:opacity-50"
              >
                <Plus size={20} strokeWidth={2.5} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
