import { createClient } from '@supabase/supabase-js';

// Подключение Supabase в перспективе. Пока работаем в Демо-режиме:
// если переменные окружения не заданы — клиент остается null,
// и AuthContext автоматически переключается на локальный стейт.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || null;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || null;

export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export const isSupabaseEnabled = Boolean(supabase);
