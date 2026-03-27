'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { courierLogin } from '@/lib/api';
import { useCourierAuth } from '@/lib/courier-auth';
import { Package, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const loginSchema = z.object({
  identifier: z.string().min(3, 'Введите логин или телефон'),
  password: z.string().min(4, 'Введите пароль'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function CourierLogin() {
  const { login } = useCourierAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await courierLogin(data.identifier, data.password);
      login(res.jwt, res.user);
      // Layout component handles the redirect via useEffect
    } catch (err: any) {
      setError('Неверный логин или пароль');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-sm mx-auto w-full">
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="w-16 h-16 bg-primary rounded-3xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary-200">
          <Package size={32} />
        </div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-primary-700 to-primary-500">
          Courier App
        </h1>
        <p className="text-surface-500 text-sm mt-1">Авторизация для сотрудников</p>
      </motion.div>

      <motion.form 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit(onSubmit)} 
        className="bg-white p-6 rounded-[2rem] shadow-card space-y-4"
      >
        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium text-center border border-red-100">
            {error}
          </div>
        )}

        <div>
           <input
             type="text"
             {...register('identifier')}
             placeholder="Логин или телефон"
             className="w-full h-14 bg-surface-50 rounded-2xl border-none shadow-inner px-4 focus:ring-2 focus:ring-primary-300 transition-all font-medium text-[16px]"
           />
           {errors.identifier && <p className="text-red-500 text-xs mt-1 pl-2">{errors.identifier.message}</p>}
        </div>

        <div>
           <input
             type="password"
             {...register('password')}
             placeholder="Пароль"
             className="w-full h-14 bg-surface-50 rounded-2xl border-none shadow-inner px-4 focus:ring-2 focus:ring-primary-300 transition-all font-medium text-[16px]"
           />
           {errors.password && <p className="text-red-500 text-xs mt-1 pl-2">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-primary h-14 mt-4 flex items-center justify-center text-lg shadow-primary-200 shadow-lg"
        >
          {isSubmitting ? <Loader2 className="animate-spin" /> : 'Войти в систему'}
        </button>
      </motion.form>
    </div>
  );
}
