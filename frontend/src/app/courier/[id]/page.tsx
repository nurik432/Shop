'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCourierOrders, updateOrderStatus } from '@/lib/api';
import { useCourierAuth } from '@/lib/courier-auth';
import { formatPrice } from '@/lib/utils';
import { MapPin, Phone, ChevronLeft, Loader2, CheckCircle, Navigation } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function OrderDetail({ params }: { params: { id: string } }) {
  const { jwt, user } = useCourierAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [success, setSuccess] = useState(false);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['courier-orders', user?.documentId],
    queryFn: () => getCourierOrders(jwt!, user!.documentId),
    enabled: !!jwt && !!user,
  });

  const order = orders.find(o => o.documentId === params.id);

  const { mutate: deliverOrder, isPending } = useMutation({
    mutationFn: () => updateOrderStatus(jwt!, order!.documentId, 'delivered'),
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['courier-orders', user?.documentId] });
      // Go back to list after 2 seconds
      setTimeout(() => router.push('/courier'), 2000);
    },
  });

  if (isLoading) {
    return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  if (!order) {
    return (
      <div className="p-8 text-center text-surface-500 font-medium flex flex-col items-center">
        <p>Заказ не найден (или уже доставлен)</p>
        <button onClick={() => router.push('/courier')} className="btn-primary mt-6">
          Назад к списку
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-primary-50">
        <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-primary-200">
          <CheckCircle size={48} />
        </div>
        <h1 className="text-3xl font-black text-primary-900 mb-2">Успешно!</h1>
        <p className="text-primary-700 font-medium">Статус изменен на "Доставлен"</p>
        <p className="text-primary-600 text-sm mt-8 animate-pulse">Возвращение к списку...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] pb-safe relative">
      <div className="bg-white px-4 py-3 border-b flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <button 
          onClick={() => router.push('/courier')}
          className="w-10 h-10 flex items-center justify-center bg-surface-50 rounded-full active:scale-95"
        >
          <ChevronLeft size={24} className="text-surface-700" />
        </button>
        <h1 className="font-bold text-lg">Заказ {order.id_public}</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Address Card */}
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm">
          <h2 className="text-surface-500 text-sm font-semibold uppercase tracking-wider mb-2">Адрес доставки</h2>
          <div className="flex items-start gap-3">
             <MapPin className="text-accent-500 shrink-0 mt-0.5" />
             <p className="font-medium text-lg leading-snug">{order.delivery_address}</p>
          </div>
          
          <div className="mt-4 pt-4 border-t flex gap-3">
             <a 
               href={`https://yandex.ru/maps/?text=${encodeURIComponent(order.delivery_address)}`}
               target="_blank" rel="noreferrer"
               className="flex-1 bg-surface-100 hover:bg-surface-200 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all"
             >
               <Navigation size={18} />
               На карте
             </a>
             <a 
               href={`tel:${order.customer_phone}`}
               className="flex-1 bg-green-100 text-green-700 hover:bg-green-200 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all"
             >
               <Phone size={18} />
               Позвонить
             </a>
          </div>
        </div>

        {/* Payment & Items */}
        <div className="bg-white p-5 rounded-[1.5rem] shadow-sm">
          <div className="flex justify-between items-center mb-4 pb-4 border-b">
             <div>
                <h2 className="text-surface-500 text-sm font-semibold uppercase tracking-wider mb-1">Сумма и оплата</h2>
                <div className="font-bold text-xl">{formatPrice(order.total_amount)}</div>
             </div>
             <div className="text-right">
                <span className={`px-3 py-1 rounded-lg text-sm font-bold ${order.payment_method === 'cash' ? 'bg-orange-100 text-orange-700' : 'bg-green-50 text-green-700'}`}>
                   {order.payment_method === 'cash' ? 'Получить наличные' : 'Оплачено'}
                </span>
             </div>
          </div>
          
          <h3 className="font-bold mb-3 flex items-center justify-between">
            <span>Состав заказа</span>
            <span className="text-surface-400 font-medium">{order.items.length} позиций</span>
          </h3>
          <ul className="space-y-3">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between items-start text-sm">
                <div className="pr-4">
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="ml-2">{item.product?.name || `Product ID: ${item.product}`}</span>
                </div>
                <div className="font-semibold text-surface-500 shrink-0">
                  {formatPrice(item.price_at_purchase * item.quantity)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Action Area */}
      <div className="mt-auto p-4 bg-white md:bg-transparent shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] md:shadow-none pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <button
          onClick={() => deliverOrder()}
          disabled={isPending}
          className="w-full bg-primary-500 hover:bg-primary-600 text-white font-black text-xl py-5 rounded-[1.5rem] shadow-lg shadow-primary-200 flex items-center justify-center gap-3 active:scale-[0.98] transition-all disabled:opacity-70 disabled:active:scale-100"
        >
          {isPending ? (
            <Loader2 className="animate-spin" />
          ) : (
             <>
               <CheckCircle size={28} />
               Доставлен
             </>
          )}
        </button>
      </div>
    </div>
  );
}
