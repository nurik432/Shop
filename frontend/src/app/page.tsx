'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HeroSection } from '@/components/HeroSection';
import { CategoryBanner } from '@/components/CategoryBanner';
import { ProductCard } from '@/components/ProductCard';
import { FloatingCartAction } from '@/components/FloatingCartAction';
import { CartDrawer } from '@/components/CartDrawer';
import { getCategories, getProducts } from '@/lib/api';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Debounced search logic could be added here; for now we pass directly or rely on user typing
  
  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products', activeCategory, searchTerm],
    queryFn: () => getProducts({ categorySlug: activeCategory || undefined, search: searchTerm }),
  });

  const products = productsData?.data || [];

  return (
    <main className="container-app pb-24 min-h-screen flex flex-col pt-safe">
      <HeroSection onSearch={setSearchTerm} />
      
      {loadingCategories ? (
        <div className="h-[170px] flex items-center justify-center">
          <Loader2 className="animate-spin text-primary-300" />
        </div>
      ) : (
        <CategoryBanner 
          categories={categories} 
          activeCategory={activeCategory} 
          onSelect={setActiveCategory} 
        />
      )}

      <div className="flex-1">
        <h2 className="text-lg font-bold mb-4">
          {searchTerm ? 'Результаты поиска' : activeCategory ? 'Товары в категории' : 'Популярное'}
        </h2>
        
        {loadingProducts ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="card h-[280px] p-4 flex flex-col animate-pulse">
                <div className="w-full aspect-square bg-surface-200 rounded-xl mb-3" />
                <div className="h-4 bg-surface-200 rounded w-2/3 mb-2" />
                <div className="h-3 bg-surface-200 rounded w-1/2 mb-auto" />
                <div className="h-6 bg-surface-200 rounded w-1/3 mt-3" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-surface-500">
            Товары не найдены
          </div>
        )}
      </div>

      <CartDrawer />
      <FloatingCartAction />
    </main>
  );
}
