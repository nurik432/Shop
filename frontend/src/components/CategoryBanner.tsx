'use client';

import { Category } from '@/lib/api';
import { cn, getStrapiMedia } from '@/lib/utils';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface CategoryBannerProps {
  categories: Category[];
  activeCategory: string | null;
  onSelect: (slug: string | null) => void;
}

export function CategoryBanner({ categories, activeCategory, onSelect }: CategoryBannerProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">Категории</h2>
        {activeCategory && (
          <button 
            onClick={() => onSelect(null)}
            className="text-primary-600 text-sm font-medium"
          >
            Сбросить
          </button>
        )}
      </div>
      
      {/* Horizontal scroll area with hidden scrollbar */}
      <div className="flex gap-3 overflow-x-auto pb-4 -mx-4 px-4 snap-x">
        {categories.map((category, i) => {
          const isActive = activeCategory === category.slug;
          return (
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={category.id}
              onClick={() => onSelect(category.slug)}
              className={cn(
                "relative shrink-0 w-[110px] h-[130px] rounded-[1.5rem] overflow-hidden snap-start transition-all duration-200 active:scale-95 group shadow-sm",
                isActive ? "ring-2 ring-primary ring-offset-2" : "opacity-90 grayscale-[0.2] hover:opacity-100 hover:grayscale-0"
              )}
            >
              {category.image && (
                <Image
                  src={getStrapiMedia(category.image.url)}
                  alt={category.name}
                  fill
                  className="object-cover"
                />
              )}
              {/* Dark gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <div className="absolute bottom-3 left-3 right-3 text-left">
                <span className="text-white font-bold text-sm leading-tight drop-shadow-md">
                  {category.name}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
