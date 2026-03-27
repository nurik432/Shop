'use client';

import { useQuery } from '@tanstack/react-query';
import { getCourierOrders } from '@/lib/api';
import { useCourierAuth } from '@/lib/courier-auth';
import { formatPrice } from '@/lib/utils';
import { Loader2, MapPin, Clock, Navigation } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CourierOrdersList() {
  const { jwt, user } = useCourierAuth();
  const router = useRouter();

  const { data: orders = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['courier-orders', user?.documentId],
    queryFn: () => getCourierOrders(jwt!, user!.documentId),
    enabled: !!jwt && !!user,
    refetchInterval: 30000, // auto-refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center">
        <Loader2 size={40} className="animate-spin text-primary" />
        <p className="text-surface-500 font-medium mt-4">Загрузка заказов...</p>
      </div>
    );
  }

  return (
    <div className="p-4 safe-bottom">
      <div className="flex items-center justify-between mb-4 px-2">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-surface-800 to-surface-500">
          Активные заказы ({orders.length})
        </h1>
        {isRefetching && <Loader2 size={16} className="animate-spin text-surface-400" />}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-8 text-center shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center text-surface-400 mb-4">
            <Navigation size={28} />
          </div>
          <h2 className="text-xl font-bold text-surface-800 mb-2">Новых заказов нет</h2>
          <p className="text-surface-500 font-medium">Отдохните, мы ждем поступлений. Список обновится автоматически.</p>
          <button 
            onClick={() => refetch()} 
            className="mt-6 font-medium text-primary bg-primary-50 px-6 py-2 rounded-xl active:bg-primary-100 transition-colors"
          >
            Обновить вручную
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div 
              key={order.id}
              onClick={() => router.push(`/courier/${order.documentId}`)}
              className="bg-white rounded-[1.5rem] p-5 shadow-sm active:scale-[0.98] transition-all cursor-pointer border border-transparent hover:border-surface-200"
            >
              <div className="flex justify-between items-start mb-3">
                <span className="bg-primary-50 text-primary-700 font-bold px-3 py-1 rounded-lg tracking-wider">
                  {order.id_public}
                </span>
                <span className="text-xl font-bold text-surface-900">
                  {formatPrice(order.total_amount)}
                </span>
              </div>
              
              <div className="flex items-start gap-3 text-surface-700 font-medium leading-snug mb-3">
                <MapPin size={18} className="shrink-0 text-accent-500 mt-[2px]" />
                <span>{order.delivery_address}</span>
              </div>

              {order.delivery_time && (
                <div className="flex items-center gap-3 text-surface-500 text-sm mb-3">
                  <Clock size={16} className="shrink-0" />
                  <span>{order.delivery_time}</span>
                </div>
              )}

              <div className="h-[1px] bg-surface-100 w-full my-3" />

              <div className="text-sm font-semibold text-primary flex items-center justify-between">
                <span>К оплате: {order.payment_method === 'cash' ? 'Наличные' : 'Оплачено (Карта)'}</span>
                <span className="bg-surface-100 text-surface-600 px-2 py-0.5 rounded-md">
                  {order.items.length} поз.
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
