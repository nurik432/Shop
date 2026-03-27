'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCartStore } from '@/lib/store';
import { createOrder, validateStock } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { ChevronLeft, Loader2, CheckCircle2 } from 'lucide-react';

const checkoutSchema = z.object({
  customer_phone: z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Введите корректный номер телефона'),
  delivery_address: z.string().min(10, 'Укажите полный адрес (улица, дом, квартира)'),
  payment_method: z.enum(['cash', 'card_online', 'card_on_delivery']),
  delivery_time: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCartStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      payment_method: 'card_online',
      delivery_time: 'В ближайшее время (~15 мин)',
    },
  });

  const onSubmit = async (data: CheckoutFormValues) => {
    if (items.length === 0) return;
    setIsSubmitting(true);
    setStockError(null);

    try {
      // 1. First, validate stock using our custom Strapi endpoint
      const stockCheck = await validateStock(
        items.map(i => ({ product: i.id, quantity: i.quantity }))
      );

      if (!stockCheck.available) {
        const errorMsg = stockCheck.unavailable
          .map(u => `«${u.name || 'Товар'}»: доступно ${u.available}, запрошено ${u.requested}`)
          .join(', ');
        setStockError(`Недостаточно товара на складе: ${errorMsg}`);
        setIsSubmitting(false);
        return;
      }

      // 2. Stock is OK — create the order
      const orderData = {
        ...data,
        total_amount: totalPrice(),
        items: items.map(i => ({
          product: i.id,
          quantity: i.quantity,
          price_at_purchase: i.price,
        })),
      };

      await createOrder(orderData);
      
      clearCart();
      setSuccess(true);
      
    } catch (err: any) {
      setStockError(err.message || 'Ошибка оформления заказа. Попробуйте снова.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="container-app min-h-screen flex flex-col items-center justify-center pt-safe pb-safe text-center">
        <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} className="text-primary-600" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Заказ принят!</h1>
        <p className="text-surface-500 mb-8 max-w-xs">
          Курьер уже собирает ваши продукты. Мы сообщим о статусе доставки по SMS.
        </p>
        <button 
          onClick={() => router.push('/')}
          className="btn-primary w-full"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-app min-h-screen flex flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold mb-4">Корзина пуста</h1>
        <button onClick={() => router.push('/')} className="btn-primary">
          Выбрать товары
        </button>
      </div>
    );
  }

  return (
    <div className="container-app min-h-screen flex flex-col pt-safe pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 py-4 mb-6">
        <button 
          onClick={() => router.back()}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-100 hover:bg-surface-200 active:scale-95 transition-all"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">Оформление заказа</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col gap-6">
        
        {/* Error Alert */}
        {stockError && (
          <div className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-100">
            {stockError}
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1 pl-2">Телефон</label>
            <input
              type="tel"
              {...register('customer_phone')}
              placeholder="+7 (999) 000-00-00"
              className="w-full h-14 bg-white rounded-2xl border-none shadow-sm px-4 focus:ring-2 focus:ring-primary-100 transition-all font-medium text-[16px]"
            />
            {errors.customer_phone && <p className="text-red-500 text-xs mt-1 pl-2">{errors.customer_phone.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1 pl-2">Адрес доставки</label>
            <textarea
              {...register('delivery_address')}
              placeholder="г. Москва, ул. Ленина, д. 1, кв. 1"
              rows={3}
              className="w-full bg-white rounded-2xl border-none shadow-sm p-4 focus:ring-2 focus:ring-primary-100 transition-all font-medium resize-none text-[16px]"
            />
            {errors.delivery_address && <p className="text-red-500 text-xs mt-1 pl-2">{errors.delivery_address.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1 pl-2">Способ оплаты</label>
            <select
              {...register('payment_method')}
              className="w-full h-14 bg-white rounded-2xl border-none shadow-sm px-4 focus:ring-2 focus:ring-primary-100 transition-all font-medium text-[16px] appearance-none"
            >
              <option value="card_online">Картой онлайн (СБП/Мир)</option>
              <option value="card_on_delivery">Картой курьеру</option>
              <option value="cash">Наличными при получении</option>
            </select>
            {errors.payment_method && <p className="text-red-500 text-xs mt-1 pl-2">{errors.payment_method.message}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1 pl-2">Время доставки</label>
            <input
              type="text"
              {...register('delivery_time')}
              className="w-full h-14 bg-white rounded-2xl border-none shadow-sm px-4 focus:ring-2 focus:ring-primary-100 transition-all font-medium text-[16px] text-surface-500 bg-surface-50"
              readOnly
            />
          </div>
        </div>

        {/* Summary Footer */}
        <div className="mt-auto bg-white rounded-[2rem] p-6 shadow-drawer pb-[calc(1.5rem+env(safe-area-inset-bottom))] mb-[-2rem] -mx-4">
          <div className="flex justify-between items-center mb-6">
            <span className="text-surface-500 font-medium">Сумма заказа ({items.length} шт)</span>
            <span className="text-xl font-bold">{formatPrice(totalPrice())}</span>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Оформление...</span>
              </>
            ) : (
              <span>Оплатить {formatPrice(totalPrice())}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
