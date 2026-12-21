// client/src/pages/Home.tsx
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import ChristmasSnow from '@/components/ChristmasSnow';
import { seasonalDates } from '@/components/seasonalDates';
import { NewYearFireworks } from '@/components/NewYearDecorations';
import Recap2026 from '@/components/Recap2026';
import { useAuth } from '@/context/AuthContext';
import type { SessionUser } from '@/context/AuthContext';
import { supabase } from '@/services/supabaseClient';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Cake,
  Coffee,
  LogOut,
  MinusCircle,
  ShoppingBag,
  Clock,
  History,
  MessageSquare,
  Loader2,
  Star,
  KeyRound,
  Trophy,
  Timer,
  Settings,
  RefreshCw,
} from 'lucide-react';

let pedidoListoAudio: HTMLAudioElement | null = null;
let audioUnlocked = false;

interface Item {
  id: string;
  nombre: string;
  disponible: boolean;
  description: string | null;
  tipo: string | null;
}

interface OrderItem extends Item {
  quantity: number;
}

interface Pedido {
  id: string;
  estado: string;
  created_at: string;
  updated_at: string;
  calificado: boolean;
  cafeteria_id: string | null;
  items: { item_nombre: string; cantidad: number }[];
}

interface Config {
  abierto: boolean;
  nombre_local: string;
  horario: string;
  horario_arr: string[];
  logo_url?: string | null;
  hero_bg_url?: string | null;
  movil_bg?: string | null;
  updated_at?: string | null;
}

interface Cafeteria {
  id: string;
  nombre_local: string;
}

type PedidoPwaRealtime = {
  id: string;
  user_id: string;
  estado: 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado';
  cafeteria_id: string | null;
  created_at: string | null;
  updated_at: string | null;
  calificado: boolean;
};

type ItemRealtime = {
  id: string;
  disponible: boolean;
  nombre: string;
  description: string | null;
  tipo: string | null;
};

type BlockReasonCode = 'TIME_LOCK' | 'RATING_LOCK';

const LOCAL_ITEM_IMAGE_FALLBACK = '/assets/items/default.webp';

const getLocalItemImage = (itemId: string) => {
  return `/assets/items/item_${itemId}.svg`;
};

// Los horarios de configuracion pueden recibirse como arreglo lunes-domingo
// o como texto etiquetado por dia.
// Nunca aplicamos el horario de un dia laborable al fin de semana.
const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'] as const;
const normalizeDay = (value: string) =>
  value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const getHorarioDia = (horarioArr: unknown, horarioTexto: string | null | undefined, date = new Date()): string => {
  const day = date.getDay();
  const name = DAY_NAMES[day];
  const values = Array.isArray(horarioArr) ? horarioArr : [];
  const entries = values.filter((v): v is string => typeof v === 'string');
  const joined = [horarioTexto || '', ...entries].join('\n');

  // Si el horario contiene nombres de dias, cada uno tiene prioridad.
  const namedLines = joined.split(/[\n;|]+/).map(v => v.trim()).filter(Boolean);
  const named = namedLines.find(v => {
    const normalized = normalizeDay(v);
    return normalized.startsWith(name + ':') || normalized.startsWith(name + ' ') || normalized === name;
  });
  if (named) {
    const cleaned = named.replace(/^[^:\s]+\s*:?\s*/u, '').trim();
    return cleaned || 'Cerrado';
  }

  // Formato habitual de la app: lunes a domingo (7 posiciones).
  // Con 5 posiciones, solamente hay horario de lunes a viernes.
  // Si hay un solo rango global, se usa en todos los dias.
  if (entries.length === 1 && !/lunes|martes|miercoles|jueves|viernes|sabado|domingo/i.test(entries[0])) {
    return entries[0].trim() || 'Horario no configurado';
  }
  const index = (day + 6) % 7;
  if (entries.length >= 7) return entries[index]?.trim() || 'Horario no configurado';
  if (entries.length >= 5 && day >= 1 && day <= 5) return entries[day - 1]?.trim() || 'Horario no configurado';

  return 'Horario no configurado';
};

const getHorarioHoy = (horarioArr: unknown, horarioTexto?: string | null, date = new Date()): string =>
  getHorarioDia(horarioArr, horarioTexto, date);

const isWithinHorario = (horarioArr: unknown, horarioTexto?: string | null, now = new Date()): boolean => {
  const today = getHorarioDia(horarioArr, horarioTexto, now);
  if (/cerrado|no disponible|no configurado|descanso/i.test(today)) return false;
  const match = today.match(/(\d{1,2}):(\d{2})\s*(?:-|–|a)\s*(\d{1,2}):(\d{2})/i);
  if (!match) return false;
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  const current = now.getHours() * 60 + now.getMinutes();
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
};

const playReadySound = () => {
  if (!pedidoListoAudio || !audioUnlocked) {
    console.warn('[AUDIO] intento de reproducción sin desbloqueo');
    return;
  }

  pedidoListoAudio.currentTime = 0;
  pedidoListoAudio.play().catch((err) => {
    console.warn('[AUDIO] error al reproducir', err);
  });
};

const unlockAudio = () => {
  if (audioUnlocked) return;

  pedidoListoAudio = new Audio('/sounds/pedido-listo.mp3');
  pedidoListoAudio.volume = 0.8;
  pedidoListoAudio.preload = 'auto';

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = null;
    navigator.mediaSession.setActionHandler('play', null);
    navigator.mediaSession.setActionHandler('pause', null);
    navigator.mediaSession.setActionHandler('stop', null);
    navigator.mediaSession.setActionHandler('seekbackward', null);
    navigator.mediaSession.setActionHandler('seekforward', null);
    navigator.mediaSession.setActionHandler('previoustrack', null);
    navigator.mediaSession.setActionHandler('nexttrack', null);
  }

  pedidoListoAudio
    .play()
    .then(() => {
      pedidoListoAudio!.pause();
      pedidoListoAudio!.currentTime = 0;
      audioUnlocked = true;
      console.log('[AUDIO] desbloqueado correctamente');
    })
    .catch((err) => {
      console.warn('[AUDIO] no se pudo desbloquear', err);
    });
};

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

async function ensurePushSubscription(userId: string) {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'denied') return;

    let permission: NotificationPermission = Notification.permission;

    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission !== 'granted') return;

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      console.warn('[PUSH] VAPID public key no definida');
      return;
    }

    const reg = await navigator.serviceWorker.ready;
    let subscription = await reg.pushManager.getSubscription();

    if (!subscription) {
      subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }

    const json = subscription.toJSON();

    await supabase.from('push_subscriptions').upsert(
      {
        user_id: userId,
        endpoint: subscription.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth,
        user_agent: navigator.userAgent,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'endpoint' }
    );

    console.log('[PUSH] suscripción asegurada');
  } catch (err) {
    console.warn('[PUSH] error silencioso', err);
  }
}

const getVersionedUrl = (url?: string | null, version?: string | null) => {
  if (!url) return '';
  return `${url}${url.includes('?') ? '&' : '?'}v=${encodeURIComponent(
    version ?? Date.now().toString()
  )}`;
};

const APP_IMAGE_CACHE_PREFIX = 'app-image-cache:v3:';

const getAppImageCacheKey = (url: string) => `${APP_IMAGE_CACHE_PREFIX}${url}`;

const readBlobAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const getImageBaseUrl = (url: string) => url.split('?')[0];

const cleanOldImageCache = (prefix: string, currentKey: string, currentUrl: string) => {
  try {
    const currentBaseUrl = getImageBaseUrl(currentUrl);

    Object.keys(localStorage).forEach((key) => {
      if (!key.startsWith(prefix)) return;
      if (key === currentKey) return;

      const storedUrl = key.replace(prefix, '');
      const storedBaseUrl = getImageBaseUrl(storedUrl);

      if (storedBaseUrl === currentBaseUrl) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.warn('[IMAGE CACHE] no se pudo limpiar caché anterior', error);
  }
};

const getCachedAppImageUrl = async (url: string): Promise<string> => {
  if (!url) return '';

  const key = getAppImageCacheKey(url);
  const cached = localStorage.getItem(key);
  if (cached) return cached;

  try {
    const response = await fetch(url, { cache: 'reload' });
    if (!response.ok) throw new Error(`No se pudo cargar imagen (${response.status})`);

    const blob = await response.blob();
    const dataUrl = await readBlobAsDataUrl(blob);

    try {
      cleanOldImageCache(APP_IMAGE_CACHE_PREFIX, key, url);
      localStorage.setItem(key, dataUrl);
    } catch (storageError) {
      console.warn('[APP IMAGE CACHE] localStorage lleno o no disponible', storageError);
    }

    return dataUrl;
  } catch (error) {
    console.warn('[APP IMAGE CACHE] usando URL directa', error);
    return url;
  }
};

export default function Home() {
  const { user, logout, refreshUser } = useAuth();

  const [minH, setMinH] = useState<string>('100svh');
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const season = seasonalDates(currentTime);
  const showChristmasSnow = season.christmasSeason;
  const [recapOpen, setRecapOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      setCurrentTime(new Date());
      // Align calendar changes with the beginning of the next local minute.
      timer = window.setTimeout(refresh, 60000 - (Date.now() % 60000) + 30);
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);

  const [items, setItems] = useState<Item[]>([]);
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [pedidosActivos, setPedidosActivos] = useState<Pedido[]>([]);
  const [pedidosHistorial, setPedidosHistorial] = useState<Pedido[]>([]);
  const [pedidosBloqueoGlobal, setPedidosBloqueoGlobal] = useState<Pedido[]>([]);
  const [blockCafeteriaName, setBlockCafeteriaName] = useState<string | null>(null);
  const [config, setConfig] = useState<Config | null>(null);

  const [cachedBgSrc, setCachedBgSrc] = useState('');
  const [cachedLogoSrc, setCachedLogoSrc] = useState('');

  const [showBirthdayModal, setShowBirthdayModal] = useState(false);

  const [loadingItems, setLoadingItems] = useState(true);
  const [loadingPedidos, setLoadingPedidos] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [ranking, setRanking] = useState<number | null>(null);
  const [loadingRanking, setLoadingRanking] = useState(true);

  const [blockReason, setBlockReason] = useState<BlockReasonCode | null>(null);
  const [countdownDisplay, setCountdownDisplay] = useState<string | null>(null);

  const cafeteriaIds = useMemo(() => user?.cafeteria_ids ?? [], [user]);
  const [cafeteriaActivaId, setCafeteriaActivaId] = useState<string | null>(null);
  const [cafeterias, setCafeterias] = useState<Cafeteria[]>([]);

  const [activeTab, setActiveTab] = useState<'menu' | 'pedidos'>('menu');

  const pedidosEstadoRef = useRef<Record<string, string>>({});
  const notifiedRef = useRef<Set<string>>(new Set());
  const realtimeChannelRef = useRef<any>(null);
  const pedidosFetchInFlightRef = useRef(false);
  const lastPedidosSyncRef = useRef(0);

  const blockRef = useRef<{
    reason: BlockReasonCode | null;
    expiresAt: Date | null;
    cafeteriaName: string | null;
  }>({
    reason: null,
    expiresAt: null,
    cafeteriaName: null,
  });

  const backgroundRawUrl = useMemo(() => {
    return isMobileViewport
      ? config?.movil_bg || config?.hero_bg_url || ''
      : config?.hero_bg_url || '';
  }, [isMobileViewport, config?.movil_bg, config?.hero_bg_url]);

  useEffect(() => {
    let cancelled = false;

    const loadAppImages = async () => {
      const version = config?.updated_at || '';
      const bgVersionedUrl = getVersionedUrl(backgroundRawUrl, version);
      const logoVersionedUrl = getVersionedUrl(config?.logo_url, version);

      if (bgVersionedUrl) {
        const bg = await getCachedAppImageUrl(bgVersionedUrl);
        if (!cancelled) setCachedBgSrc(bg);
      } else {
        setCachedBgSrc('');
      }

      if (logoVersionedUrl) {
        const logo = await getCachedAppImageUrl(logoVersionedUrl);
        if (!cancelled) setCachedLogoSrc(logo);
      } else {
        setCachedLogoSrc('');
      }
    };

    loadAppImages();

    return () => {
      cancelled = true;
    };
  }, [backgroundRawUrl, config?.logo_url, config?.updated_at]);

  useEffect(() => {
    const handler = () => unlockAudio();
    window.addEventListener('click', handler, { once: true });
    window.addEventListener('touchstart', handler, { once: true });

    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('touchstart', handler);
    };
  }, []);

  useEffect(() => {
    if (!audioUnlocked) return;

    const pedidoListoPendiente = pedidosActivos.find(
      (p) => p.estado === 'listo' && !notifiedRef.current.has(p.id)
    );

    if (pedidoListoPendiente) {
      notifiedRef.current.add(pedidoListoPendiente.id);
      playReadySound();

      if (Notification.permission === 'granted') {
        new Notification('☕ Pedido listo', {
          body: 'Tu pedido ya puede ser retirado',
          icon: '/icon-192.png',
        });
      }

      toast({
        title: '☕ ¡Tu pedido está listo!',
        description: 'Puedes pasar a retirarlo.',
      });
    }
  }, [audioUnlocked, pedidosActivos]);

  useEffect(() => {
    if (!user) return;

    if (cafeteriaIds.length === 1) {
      setCafeteriaActivaId(cafeteriaIds[0]);
    } else {
      setCafeteriaActivaId(null);
    }
  }, [user, cafeteriaIds]);

  useEffect(() => {
    const setViewportData = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      const w = window.visualViewport?.width ?? window.innerWidth;
      setMinH(`${h}px`);
      setIsMobileViewport(w < 768);
    };

    setViewportData();

    window.visualViewport?.addEventListener('resize', setViewportData);
    window.addEventListener('resize', setViewportData);

    return () => {
      window.visualViewport?.removeEventListener('resize', setViewportData);
      window.removeEventListener('resize', setViewportData);
    };
  }, []);

  const checkBirthday = (birthDate: string) => {
    try {
      if (!birthDate) return;

      const [year, month, day] = birthDate.split('-').map(Number);
      const birth = new Date(year, month - 1, day);
      const today = new Date();
      const todayKey = today.toDateString();

      if (localStorage.getItem('birthdayModalShown') === todayKey) return;

      const isSameMonth = today.getMonth() === birth.getMonth();
      const isSameDay = today.getDate() === birth.getDate();

      if (isSameMonth && isSameDay) {
        setShowBirthdayModal(true);
        localStorage.setItem('birthdayModalShown', todayKey);
      }
    } catch (e) {
      console.error('Error parsing birth date', e);
    }
  };

  useEffect(() => {
    if (!user?.fecha_nacimiento) return;

    checkBirthday(user.fecha_nacimiento);

    const interval = setInterval(() => {
      if (user?.fecha_nacimiento) checkBirthday(user.fecha_nacimiento);
    }, 60000);

    return () => clearInterval(interval);
  }, [user]);

  const fetchConfig = useCallback(async () => {
    if (!cafeteriaActivaId) return;

    try {
      const { data, error } = await supabase
        .from('configuracion')
        .select('abierto, nombre_local, horario, horario_arr, logo_url, hero_bg_url, movil_bg, updated_at')
        .eq('id', cafeteriaActivaId)
        .single();

      if (error) throw error;
      if (data) setConfig(data);
    } catch (err: any) {
      console.error('Error fetching config:', err.message);
    }
  }, [cafeteriaActivaId]);

  const cafeteriaOperativa = useMemo(() => {
    if (!config) return false;
    if (!config.abierto) return false;
    return isWithinHorario(config.horario_arr, config.horario, currentTime);
  }, [config, currentTime]);

  const fetchCafeterias = async () => {
    if (!user || cafeteriaIds.length === 0) {
      setCafeterias([]);
      return;
    }

    const { data, error } = await supabase
      .from('configuracion')
      .select('id, nombre_local')
      .in('id', cafeteriaIds)
      .order('nombre_local');

    if (error) {
      console.error('Error fetching cafeterias:', error.message);
      setCafeterias([]);
      return;
    }

    setCafeterias(data ?? []);
  };

  useEffect(() => {
    if (!user) return;
    fetchCafeterias();
  }, [user, cafeteriaIds]);

  const fetchMenu = useCallback(async () => {
    if (!cafeteriaActivaId) return;

    setLoadingItems(true);

    try {
      const { data, error } = await supabase
        .from('items')
        .select('id, nombre, disponible, description, tipo')
        .eq('cafeteria_id', cafeteriaActivaId);

      if (error) throw error;
      if (data) setItems(data);
    } catch (err: any) {
      console.error('Error fetching items:', err.message);
    } finally {
      setLoadingItems(false);
    }
  }, [cafeteriaActivaId]);

  const fetchPedidos = useCallback(
    async (silent = false) => {
      if (!user || !cafeteriaActivaId || cafeteriaIds.length === 0) return;
      if (pedidosFetchInFlightRef.current) return;

      pedidosFetchInFlightRef.current = true;
      lastPedidosSyncRef.current = Date.now();

      if (!silent) setLoadingPedidos(true);

      try {
        const { data, error } = await supabase
          .from('pedidos_pwa')
          .select(`
            id, estado, created_at, updated_at, calificado, cafeteria_id,
            items:pedido_pwa_items ( item_nombre, cantidad )
          `)
          .eq('user_id', user.id)
          .in('cafeteria_id', cafeteriaIds)
          .order('updated_at', { ascending: false });

        if (error) throw error;

        const pedidos = (data ?? []) as Pedido[];

        pedidos.forEach((p) => {
          pedidosEstadoRef.current[p.id] = p.estado;
        });

        setPedidosBloqueoGlobal(pedidos);

        const pedidosCafeteriaActiva = pedidos.filter(
          (p) => p.cafeteria_id === cafeteriaActivaId
        );

        setPedidosActivos(
          pedidosCafeteriaActiva.filter((p) =>
            ['pendiente', 'preparando', 'listo'].includes(p.estado)
          )
        );

        setPedidosHistorial(
          pedidosCafeteriaActiva
            .filter((p) => p.estado === 'entregado')
            .sort(
              (a, b) =>
                new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
            )
        );
      } catch (err: any) {
        console.error('Fetch pedidos error:', err.message);
      } finally {
        pedidosFetchInFlightRef.current = false;
        if (!silent) setLoadingPedidos(false);
      }
    },
    [user?.id, cafeteriaActivaId, cafeteriaIds]
  );

  useEffect(() => {
    notifiedRef.current.clear();
  }, [cafeteriaActivaId]);

  const fetchUserRanking = useCallback(async () => {
    if (!user) return;

    setLoadingRanking(true);

    try {
      const { data, error } = await supabase.rpc('get_user_last_month_rank', {
        p_user_id: user.id,
      });

      if (error) throw error;
      setRanking(data ?? null);
    } catch (err: any) {
      console.error('Error fetching ranking:', err.message);
      setRanking(null);
    } finally {
      setLoadingRanking(false);
    }
  }, [user]);

  useEffect(() => {
    if (!cafeteriaActivaId) return;

    const loadAll = async () => {
      await Promise.all([fetchConfig(), fetchMenu(), fetchPedidos()]);
    };

    loadAll();
  }, [cafeteriaActivaId, fetchConfig, fetchMenu, fetchPedidos]);

  // El ranking depende del usuario, no de la cafetería seleccionada.
  // Así evitamos repetir esta RPC cada vez que el usuario cambia de cafetería.
  useEffect(() => {
    if (!user?.id) return;
    fetchUserRanking();
  }, [user?.id, fetchUserRanking]);

  useEffect(() => {
    if (!user?.id || !cafeteriaActivaId) {
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current);
        realtimeChannelRef.current = null;
      }
      return;
    }

    notifiedRef.current.clear();

    if (realtimeChannelRef.current) {
      supabase.removeChannel(realtimeChannelRef.current);
    }

    const channel = supabase
      .channel(`pedidos-pwa-${cafeteriaActivaId}-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pedidos_pwa',
          filter: `cafeteria_id=eq.${cafeteriaActivaId}`,
        },
        (payload) => {
          const nuevo = payload.new as PedidoPwaRealtime | null;
          if (!nuevo || nuevo.user_id !== user.id) return;

          const estadoPrevio = pedidosEstadoRef.current[nuevo.id];
          const estadoNuevo = nuevo.estado;

          if (estadoPrevio !== 'listo' && estadoNuevo === 'listo') {
            if (!notifiedRef.current.has(nuevo.id)) {
              notifiedRef.current.add(nuevo.id);
              playReadySound();

              if (Notification.permission === 'granted') {
                new Notification('☕ Pedido listo', {
                  body: 'Tu pedido ya puede ser retirado',
                  icon: '/icon-192.png',
                });
              }

              toast({
                title: '☕ ¡Tu pedido está listo!',
                description: 'Puedes pasar a retirarlo.',
              });
            }
          }

          pedidosEstadoRef.current[nuevo.id] = estadoNuevo;

          setPedidosBloqueoGlobal((prev) =>
            prev.map((p) =>
              p.id === nuevo.id
                ? {
                    ...p,
                    estado: estadoNuevo,
                    updated_at: nuevo.updated_at ?? p.updated_at,
                    calificado: nuevo.calificado ?? p.calificado,
                  }
                : p
            )
          );

          setPedidosActivos((prev) => {
            const existente = prev.find((p) => p.id === nuevo.id);

            if (estadoNuevo === 'entregado') {
              if (existente) {
                const entregado: Pedido = {
                  ...existente,
                  estado: 'entregado',
                  updated_at: nuevo.updated_at ?? existente.updated_at,
                  calificado: nuevo.calificado ?? existente.calificado,
                };

                setPedidosHistorial((historialPrev) => [
                  entregado,
                  ...historialPrev.filter((p) => p.id !== nuevo.id),
                ]);
              } else {
                setPedidosHistorial((historialPrev) =>
                  historialPrev.map((p) =>
                    p.id === nuevo.id
                      ? {
                          ...p,
                          updated_at: nuevo.updated_at ?? p.updated_at,
                          calificado: nuevo.calificado ?? p.calificado,
                        }
                      : p
                  )
                );
              }

              return prev.filter((p) => p.id !== nuevo.id);
            }

            return prev.map((p) =>
              p.id === nuevo.id
                ? {
                    ...p,
                    estado: estadoNuevo,
                    updated_at: nuevo.updated_at ?? p.updated_at,
                    calificado: nuevo.calificado ?? p.calificado,
                  }
                : p
            );
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'items',
          filter: `cafeteria_id=eq.${cafeteriaActivaId}`,
        },
        (payload) => {
          const nuevo = payload.new as ItemRealtime | null;
          if (!nuevo) return;

          setItems((prev) =>
            prev.map((item) =>
              item.id === nuevo.id
                ? {
                    ...item,
                    disponible: nuevo.disponible,
                    nombre: nuevo.nombre,
                    description: nuevo.description,
                    tipo: nuevo.tipo,
                  }
                : item
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'configuracion',
          filter: `id=eq.${cafeteriaActivaId}`,
        },
        (payload) => {
          const nuevo = payload.new as Config | null;
          if (nuevo) setConfig(nuevo);
        }
      )
      .subscribe((status) => {
        console.log('[REALTIME STATUS]', status);
      });

    realtimeChannelRef.current = channel;

    return () => {
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current);
        realtimeChannelRef.current = null;
      }
    };
  }, [user?.id, cafeteriaActivaId]);

  // Ya no hacemos polling cada 5 segundos. Realtime mantiene la pantalla al día.
  // Sólo resincronizamos al volver a la pestaña/ventana y, como máximo,
  // si han pasado 60 segundos desde la última lectura.
  useEffect(() => {
    if (!user?.id || !cafeteriaActivaId) return;

    const resyncIfNeeded = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastPedidosSyncRef.current < 60_000) return;
      fetchPedidos(true);
    };

    document.addEventListener('visibilitychange', resyncIfNeeded);
    window.addEventListener('focus', resyncIfNeeded);

    return () => {
      document.removeEventListener('visibilitychange', resyncIfNeeded);
      window.removeEventListener('focus', resyncIfNeeded);
    };
  }, [user?.id, cafeteriaActivaId, fetchPedidos]);

  const evaluateOrderBlock = useCallback(() => {
    const getCafeName = (cafeteriaId: string | null) => {
      if (!cafeteriaId) return null;
      return cafeterias.find((c) => c.id === cafeteriaId)?.nombre_local ?? null;
    };

    const pedidosParaBloqueo =
      cafeteriaIds.length > 1
        ? pedidosBloqueoGlobal
        : pedidosHistorial.concat(pedidosActivos);

    const pendienteCalificacion = pedidosParaBloqueo.find(
      (p) => p.estado === 'entregado' && !p.calificado
    );

    if (pendienteCalificacion) {
      const cafeName = getCafeName(pendienteCalificacion.cafeteria_id);

      blockRef.current = {
        reason: 'RATING_LOCK',
        expiresAt: null,
        cafeteriaName: cafeName,
      };

      setBlockReason('RATING_LOCK');
      setBlockCafeteriaName(cafeName);
      setCountdownDisplay(null);
      return;
    }

    const ultimoPedido =
      [...pedidosParaBloqueo].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0] ?? null;

    if (!ultimoPedido) {
      blockRef.current = {
        reason: null,
        expiresAt: null,
        cafeteriaName: null,
      };

      setBlockReason(null);
      setBlockCafeteriaName(null);
      setCountdownDisplay(null);
      return;
    }

    const createdAt = new Date(ultimoPedido.created_at);
    const expires = new Date(createdAt.getTime() + 60 * 60 * 1000);

    if (expires.getTime() > Date.now()) {
      const cafeName = getCafeName(ultimoPedido.cafeteria_id);

      blockRef.current = {
        reason: 'TIME_LOCK',
        expiresAt: expires,
        cafeteriaName: cafeName,
      };

      setBlockReason('TIME_LOCK');
      setBlockCafeteriaName(cafeName);
      return;
    }

    blockRef.current = {
      reason: null,
      expiresAt: null,
      cafeteriaName: null,
    };

    setBlockReason(null);
    setBlockCafeteriaName(null);
    setCountdownDisplay(null);
  }, [
    cafeteriaIds.length,
    cafeterias,
    pedidosActivos,
    pedidosHistorial,
    pedidosBloqueoGlobal,
  ]);

  useEffect(() => {
    if (!loadingPedidos) {
      evaluateOrderBlock();
    }
  }, [loadingPedidos, evaluateOrderBlock]);

  useEffect(() => {
    if (!blockRef.current.reason) return;

    const updateCountdown = () => {
      if (
        blockRef.current.reason === 'TIME_LOCK' &&
        blockRef.current.expiresAt
      ) {
        const diff = blockRef.current.expiresAt.getTime() - Date.now();

        if (diff <= 0) {
          blockRef.current = {
            reason: null,
            expiresAt: null,
            cafeteriaName: null,
          };

          setBlockReason(null);
          setBlockCafeteriaName(null);
          setCountdownDisplay(null);
          return;
        }

        const min = Math.ceil(diff / 60000);
        setCountdownDisplay(`Próximo pedido en ${min} min.`);
      }

      if (blockRef.current.reason === 'RATING_LOCK') {
        setCountdownDisplay(
          'Debes calificar tu último pedido para pedir de nuevo.'
        );
      }
    };

    updateCountdown();

    const id = setInterval(updateCountdown, 10000);

    return () => clearInterval(id);
  }, [blockReason]);

  const isOrderBlocked = !!blockReason;
  const hasMultipleCafeterias = cafeteriaIds.length > 1;

  const finalBlockReason =
    blockReason === 'RATING_LOCK'
      ? hasMultipleCafeterias && blockCafeteriaName
        ? `Debes calificar tu último pedido en ${blockCafeteriaName} para pedir de nuevo.`
        : 'Debes calificar tu último pedido. (Ver en "Mis Pedidos")'
      : hasMultipleCafeterias && blockCafeteriaName && countdownDisplay
      ? `Bloqueo por pedido reciente en ${blockCafeteriaName}. ${countdownDisplay}`
      : countdownDisplay;

  const handleUpdateQuantity = (item: Item, action: 'inc' | 'dec') => {
    if (action === 'dec') {
      setOrder([]);
      return;
    }

    if (!cafeteriaOperativa) {
      toast({
        title: 'Cafetería no disponible',
        description: !config?.abierto
          ? 'La cafetería se encuentra cerrada.'
          : 'Estamos fuera del horario de atención.',
        variant: 'destructive',
      });
      return;
    }

    if (!cafeteriaActivaId) {
      toast({
        title: 'Selecciona cafetería',
        description: 'Debes elegir una cafetería antes de realizar un pedido.',
        variant: 'destructive',
      });
      return;
    }

    if (action === 'inc') {
      if (isOrderBlocked) {
        toast({
          title: 'Pedido bloqueado',
          description: finalBlockReason ?? 'No puedes realizar pedidos por el momento.',
          variant: 'destructive',
        });
        return;
      }

      if (order.length > 0) {
        toast({
          title: 'Límite de productos alcanzado',
          description: 'Solo puedes seleccionar un producto a la vez.',
          variant: 'destructive',
        });
        return;
      }

      setOrder([{ ...item, quantity: 1 }]);

      if (!isSheetOpen) {
        setIsSheetOpen(true);
      }
    }
  };

  const handleSubmitOrder = async () => {
    if (!cafeteriaOperativa) {
      toast({
        title: 'Pedido no disponible',
        description: !config?.abierto
          ? 'La cafetería se encuentra cerrada.'
          : 'Estamos fuera del horario de atención.',
        variant: 'destructive',
      });
      return;
    }

    if (isOrderBlocked) {
      toast({
        title: 'Pedido bloqueado',
        description: finalBlockReason ?? 'No puedes realizar pedidos por el momento.',
        variant: 'destructive',
      });
      return;
    }

    if (!user || order.length === 0) return;

    await ensurePushSubscription(user.id);

    setIsSubmitting(true);

    try {
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos_pwa')
        .insert({
          user_id: user.id,
          cafeteria_id: cafeteriaActivaId,
          estado: 'pendiente',
        })
        .select('id, estado, created_at, updated_at, calificado, cafeteria_id')
        .single();

      if (pedidoError || !pedidoData) throw pedidoError;

      const newPedidoId = pedidoData.id;

      const itemsToInsert = order.map((item) => ({
        pedido_pwa_id: newPedidoId,
        item_id: item.id,
        cantidad: item.quantity,
        item_nombre: item.nombre,
      }));

      const { error: itemsError } = await supabase
        .from('pedido_pwa_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      const nuevoPedido: Pedido = {
        id: pedidoData.id,
        estado: pedidoData.estado,
        created_at: pedidoData.created_at,
        updated_at: pedidoData.updated_at,
        calificado: pedidoData.calificado ?? false,
        cafeteria_id: pedidoData.cafeteria_id,
        items: itemsToInsert.map((item) => ({
          item_nombre: item.item_nombre,
          cantidad: item.cantidad,
        })),
      };

      pedidosEstadoRef.current[nuevoPedido.id] = nuevoPedido.estado;
      setPedidosActivos((prev) => [nuevoPedido, ...prev]);
      setPedidosBloqueoGlobal((prev) => [
        nuevoPedido,
        ...prev.filter((p) => p.id !== nuevoPedido.id),
      ]);

      toast({ title: '¡Pedido Confirmado!', description: 'Muchas Gracias.' });

      setOrder([]);
      setIsSheetOpen(false);
    } catch (error: any) {
      console.error('Error submitting order:', error);

      toast({
        title: 'Error al enviar el pedido',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingSuccess = useCallback((pedidoId: string) => {
    setPedidosHistorial((prev) =>
      prev.map((p) => (p.id === pedidoId ? { ...p, calificado: true } : p))
    );
    setPedidosBloqueoGlobal((prev) =>
      prev.map((p) => (p.id === pedidoId ? { ...p, calificado: true } : p))
    );
  }, []);

  const itemsPorCategoria = useMemo(() => {
    const cafes = items.filter((item) => item.tipo === 'cafe' && item.disponible);
    const snacks = items.filter((item) => item.tipo === 'snack' && item.disponible);
    const bebidas = items.filter(
      (item) => item.tipo !== 'cafe' && item.tipo !== 'snack' && item.disponible
    );
    const noDisponibles = items.filter((item) => !item.disponible);

    return { cafes, bebidas, snacks, noDisponibles };
  }, [items]);

  return (
    <div className={`unemi text-white relative pb-24${showChristmasSnow ? ' unemi--christmas' : ''}${season.monigote ? ' unemi--monigote' : ''}`} style={{ minHeight: minH }}>
      {showChristmasSnow && <ChristmasSnow date={currentTime} />}
      <div className="fixed inset-0 -z-20 bg-[hsl(200_100%_13.5%)] overflow-hidden">
        {cachedBgSrc ? (
          <img
            src={cachedBgSrc}
            alt=""
            aria-hidden="true"
            className="fixed inset-0 h-full w-full object-contain pointer-events-none select-none"
            draggable={false}
          />
        ) : null}

        <div className="fixed inset-0 bg-[hsl(200_100%_13.5%/_0.88)]" />
        {season.newYearCelebration && <NewYearFireworks/>}
      </div>

      <header className="p-4 flex justify-between items-start">
        <div>
          <h1 className="text-xl font-bold">
            Hola, {user && (user.name?.split(' ')[0] || 'Empleado')}
          </h1>

          <p className="text-white opacity-90">
            {config?.nombre_local || 'Cafetería Universitaria'}
          </p>

          <div className="mt-3 text-sm text-white opacity-70 flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span>{config ? getHorarioHoy(config.horario_arr, config.horario, currentTime) : '...'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  cafeteriaOperativa ? 'bg-green-500' : 'bg-red-500'
                }`}
              />

              <span>
                {cafeteriaOperativa
                  ? 'Abierta'
                  : !config?.abierto
                  ? 'Cerrada'
                  : 'Fuera de horario'}
              </span>
            </div>
          </div>

          {cafeterias.length > 1 && (
            <Select
              value={cafeteriaActivaId ?? ''}
              onValueChange={(value) => setCafeteriaActivaId(value)}
            >
              <SelectTrigger className="w-full bg-white text-black border border-gray-300 mt-3">
                <SelectValue placeholder="Selecciona cafetería" />
              </SelectTrigger>

              <SelectContent className="bg-white text-neutral-900 border border-gray-200">
                {cafeterias.map((c) => (
                  <SelectItem
                    key={c.id}
                    value={c.id}
                    className="cursor-pointer focus:bg-gray-100 focus:text-neutral-900"
                  >
                    {c.nombre_local}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <img
            src={cachedLogoSrc || undefined}
            alt="Logo"
            className="h-20 w-20 rounded-full border-2 border-unemi-orange bg-white object-contain"
          />
        </div>

        <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="bg-white text-neutral-900">
            <SheetHeader>
              <SheetTitle>Opciones</SheetTitle>
            </SheetHeader>

            <div className="mt-6 space-y-3">
              <UpdateProfileDialog
                user={user}
                triggerAsRow
                onUpdated={async () => {
                  await refreshUser();
                }}
              />

              <ChangePasswordDialog user={user} triggerAsRow />

              <SheetActionRow icon={<Trophy className="h-4 w-4" />} label="Mi resumen 2026" onClick={() => { setSettingsOpen(false); setRecapOpen(true); }} />

              <SugerenciasDialog
                user={user}
                cafeteriaId={cafeteriaActivaId}
                triggerAsRow
              />

              <SheetActionRow
                icon={<LogOut className="h-4 w-4" />}
                label="Cerrar sesión"
                variant="destructive"
                onClick={logout}
              />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <BirthdayModal
        isOpen={showBirthdayModal}
        onClose={() => setShowBirthdayModal(false)}
        name={user?.name?.split(' ')[0] || 'Empleado'}
      />

      <main className="container mx-auto px-4 py-6">
        {user && <Recap2026 userId={user.id} name={user.name || "Usuario UNEMI"} cafeterias={cafeterias} open={recapOpen} onOpenChange={setRecapOpen} /> }
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as 'menu' | 'pedidos')}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 bg-white/10 border border-white/20">
            <TabsTrigger
              value="menu"
              className="data-[state=active]:bg-unemi-orange data-[state=active]:text-white text-white"
            >
              Menú
            </TabsTrigger>

            <TabsTrigger
              value="pedidos"
              className="data-[state=active]:bg-unemi-orange data-[state=active]:text-white text-white"
            >
              Mis Pedidos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="menu">
            <RankingWidget loading={loadingRanking} ranking={ranking} />

            <OrderLockWidget
              loading={loadingPedidos}
              isBlocked={isOrderBlocked}
              reason={finalBlockReason}
            />

            <PedidosActivosWidget loading={loadingPedidos} activos={pedidosActivos} />

            {cafeterias.length > 1 && !cafeteriaActivaId ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Coffee className="h-16 w-16 text-white/40 mb-4" />

                <h3 className="text-2xl font-bold text-white mb-2">
                  Selecciona una cafetería
                </h3>

                <p className="text-white/70 max-w-md">
                  Debes seleccionar una cafetería para poder visualizar los productos disponibles
                  y realizar pedidos.
                </p>
              </div>
            ) : loadingItems ? (
              <div className="text-center py-10">
                <Coffee className="h-12 w-12 mx-auto animate-pulse text-white/70" />
                <p className="text-white/70 mt-2">Cargando menú...</p>
              </div>
            ) : (
              <>
                {itemsPorCategoria.cafes.length > 0 && (
                  <>
                    <h2 className="font-aventura text-2xl font-bold mt-6 mb-4 text-orange-400 flex items-center gap-2">
                      <Coffee /> Cafés
                    </h2>

                    <ProductGrid
                      items={itemsPorCategoria.cafes}
                      onUpdateQuantity={handleUpdateQuantity}
                      order={order}
                    />
                  </>
                )}

                {itemsPorCategoria.bebidas.length > 0 && (
                  <>
                    <h2 className="font-aventura text-2xl font-bold mt-8 mb-4 text-orange-400">
                      Nuestras Bebidas
                    </h2>

                    <ProductGrid
                      items={itemsPorCategoria.bebidas}
                      onUpdateQuantity={handleUpdateQuantity}
                      order={order}
                    />
                  </>
                )}

                {itemsPorCategoria.snacks.length > 0 && (
                  <>
                    <h2 className="font-aventura text-2xl font-bold mt-8 mb-4 text-orange-400">
                      Snacks
                    </h2>

                    <ProductGrid
                      items={itemsPorCategoria.snacks}
                      onUpdateQuantity={handleUpdateQuantity}
                      order={order}
                    />
                  </>
                )}

                {itemsPorCategoria.noDisponibles.length > 0 && (
                  <>
                    <h2 className="font-aventura text-2xl font-bold mt-8 mb-4 text-white/70">
                      No Disponibles
                    </h2>

                    <ProductGrid
                      items={itemsPorCategoria.noDisponibles}
                      onUpdateQuantity={() => {}}
                      order={order}
                      disabled
                    />
                  </>
                )}

                {items.length === 0 && !loadingItems && (
                  <div className="text-center py-10">
                    <p className="text-white/70">No hay items en el menú.</p>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="pedidos">
            <PedidosHistorialList
              user={user}
              cafeteriaId={cafeteriaActivaId}
              loading={loadingPedidos}
              historial={pedidosHistorial}
              onRatingSuccess={handleRatingSuccess}
            />
          </TabsContent>
        </Tabs>
      </main>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          {order.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed bottom-4 right-4 z-50 festive-order-button"
            >
              <Button
                variant="default"
                className="bg-white text-black rounded-full h-16 w-auto p-4 shadow-lg text-lg hover:bg-white/90"
              >
                <ShoppingBag className="mr-2 h-6 w-6" />
                Ver Pedido ({order.reduce((acc, item) => acc + item.quantity, 0)})
              </Button>
            </motion.div>
          )}
        </SheetTrigger>

        <SheetContent className="bg-white text-neutral-900">
          <SheetHeader>
            <SheetTitle className="font-aventura text-2xl text-neutral-900">
              Tu Pedido
            </SheetTitle>

            <SheetDescription className="text-neutral-600">
              Confirma tu selección. Es cortesía de la casa.
            </SheetDescription>
          </SheetHeader>

          <div className="py-4 space-y-4">
            {order.length === 0 ? (
              <p className="text-neutral-500">Aún no has seleccionado nada.</p>
            ) : (
              order.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-neutral-900">{item.nombre}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleUpdateQuantity(item, 'dec')}
                    >
                      <MinusCircle className="h-4 w-4" />
                    </Button>

                    <span className="w-8 text-center font-bold text-neutral-900">
                      {item.quantity}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <SheetFooter className="flex flex-col gap-2">
            <Button
              type="submit"
              variant="secondary"
              className="w-full"
              disabled={isSubmitting || order.length === 0 || isOrderBlocked || !cafeteriaOperativa}
              onClick={handleSubmitOrder}
            >
              {!cafeteriaOperativa
                ? 'Cafetería no disponible'
                : isOrderBlocked
                ? 'Pedido Bloqueado'
                : 'Confirmar Pedido'}
            </Button>

            {isOrderBlocked && order.length > 0 && (
              <p className="text-sm text-red-600 text-center">{finalBlockReason}</p>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function OrderLockWidget({
  loading,
  isBlocked,
  reason,
}: {
  loading: boolean;
  isBlocked: boolean;
  reason: string | null;
}) {
  if (loading || !isBlocked || !reason) return null;

  return (
    <div className="relative bg-gradient-to-r from-red-600 to-orange-600 p-4 rounded-lg shadow-lg text-white my-6">
      <div className="flex items-center gap-4">
        <Timer className="h-10 w-10 text-white/80" />

        <div>
          <h4 className="font-aventura text-xl font-bold">Pedido Bloqueado</h4>
          <p className="text-sm opacity-90">{reason}</p>
        </div>
      </div>
    </div>
  );
}

function RankingWidget({
  loading,
  ranking,
}: {
  loading: boolean;
  ranking: number | null;
}) {
  if (loading) {
    return (
      <div className="text-center py-6">
        <Loader2 className="h-8 w-8 mx-auto animate-spin text-white/70" />
        <p className="text-white/70 mt-2">Cargando tu ranking...</p>
      </div>
    );
  }

  if (!ranking) return null;

  return (
    <div className="relative bg-gradient-to-r from-orange-500 to-yellow-400 p-4 rounded-lg shadow-lg text-white my-6 overflow-hidden">
      <div className="flex items-center gap-4">
        <Trophy className="h-10 w-10 text-yellow-200" />

        <div>
          <h4 className="font-aventura text-xl font-bold">¡Felicidades!</h4>

          <p className="text-sm opacity-90">
            Fuiste el <strong>Top #{ranking}</strong> en pedidos el mes pasado.
          </p>
        </div>
      </div>

      <div
        className="absolute -top-2 -right-2 bg-yellow-300 w-16 h-16 transform rotate-45"
        style={{ filter: 'opacity(0.5)' }}
      />
    </div>
  );
}

function SheetActionRow({
  icon,
  label,
  onClick,
  variant = 'outline',
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'outline' | 'destructive';
}) {
  return (
    <Button variant={variant} className="w-full justify-start gap-2" onClick={onClick}>
      {icon}
      {label}
    </Button>
  );
}

function ChangePasswordDialog({
  user,
  triggerAsRow = false,
}: {
  user: SessionUser | null;
  triggerAsRow?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;

    if (!newPassword || !confirmPassword) {
      toast({ title: 'Campos vacíos', variant: 'destructive' });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ title: 'Las contraseñas no coinciden', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.rpc('update_user_password', {
      p_user_id: user.id,
      p_new_password: newPassword,
    });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Contraseña actualizada' });
      setIsOpen(false);
      setNewPassword('');
      setConfirmPassword('');
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerAsRow ? (
          <Button variant="outline" className="w-full justify-start gap-2">
            <KeyRound className="h-4 w-4" />
            Cambiar contraseña
          </Button>
        ) : (
          <Button variant="ghost" size="icon">
            <KeyRound className="h-5 w-5" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="bg-white text-neutral-900">
        <DialogHeader>
          <DialogTitle>Cambiar Contraseña</DialogTitle>
        </DialogHeader>

        <Input
          type="password"
          placeholder="Nueva contraseña"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <Input
          type="password"
          placeholder="Repetir contraseña"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Actualizando...' : 'Actualizar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UpdateProfileDialog({
  user,
  triggerAsRow = false,
  onUpdated,
}: {
  user: SessionUser | null;
  triggerAsRow?: boolean;
  onUpdated?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [fechaNacimiento, setFechaNacimiento] = useState(user?.fecha_nacimiento ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setPhone(user?.phone ?? '');
    setFechaNacimiento(user?.fecha_nacimiento ?? '');
  }, [user]);

  const handleSubmit = async () => {
    if (!user) return;

    if (!phone.trim() || !fechaNacimiento) {
      toast({
        title: 'Campos incompletos',
        description: 'Teléfono y fecha de nacimiento son obligatorios.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase
      .from('app_users')
      .update({
        phone: phone.trim(),
        fecha_nacimiento: fechaNacimiento,
      })
      .eq('id', user.id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Datos actualizados correctamente' });
      setIsOpen(false);
      onUpdated?.();
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerAsRow ? (
          <Button variant="outline" className="w-full justify-start gap-2">
            <RefreshCw className="h-4 w-4" />
            Actualizar datos
          </Button>
        ) : (
          <Button variant="ghost" size="icon">
            <RefreshCw className="h-5 w-5" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="bg-white text-neutral-900">
        <DialogHeader>
          <DialogTitle>Actualizar datos personales</DialogTitle>
          <DialogDescription>Mantén tu información actualizada.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Teléfono</label>
            <Input
              type="tel"
              placeholder="Ej: 0991234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Fecha de nacimiento</label>
            <Input
              type="date"
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProductGrid({
  items,
  onUpdateQuantity,
  order,
  disabled = false,
}: {
  items: Item[];
  onUpdateQuantity: (item: Item, action: 'inc' | 'dec') => void;
  order: OrderItem[];
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => {
        const itemInOrder = order.find((i) => i.id === item.id);
        const quantity = itemInOrder?.quantity || 0;
        const imageSrc = getLocalItemImage(item.id);

        return (
          <Card
            key={item.id}
            className={`dashboard-card flex flex-col justify-between overflow-hidden ${
              disabled ? 'opacity-40 grayscale' : ''
            }`}
          >
            <div className="w-full h-36 bg-white/10 flex items-center justify-center overflow-hidden">
              <img
                src={imageSrc}
                alt={item.nombre}
                className="w-full h-full object-cover"
                loading="lazy"
                draggable={false}
                onError={(event) => {
                  const img = event.currentTarget;

                  if (img.src.endsWith(LOCAL_ITEM_IMAGE_FALLBACK)) return;

                  img.src = LOCAL_ITEM_IMAGE_FALLBACK;
                }}
              />
            </div>

            <CardContent className="p-4 flex-grow">
              <CardTitle className="font-aventura text-lg">{item.nombre}</CardTitle>

              <CardDescription className="text-sm mt-1 opacity-80">
                {item.description}
              </CardDescription>
            </CardContent>

            <div className="p-4 pt-0">
              {quantity === 0 ? (
                <Button
                  className="w-full"
                  variant="secondary"
                  onClick={() => onUpdateQuantity(item, 'inc')}
                  disabled={disabled}
                >
                  Seleccionar
                </Button>
              ) : (
                <div className="flex items-center gap-2 justify-center">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10"
                    onClick={() => onUpdateQuantity(item, 'dec')}
                  >
                    <MinusCircle className="h-5 w-5" />
                  </Button>

                  <span className="w-10 text-center text-xl font-bold">{quantity}</span>
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function PedidosActivosWidget({
  loading,
  activos,
}: {
  loading: boolean;
  activos: Pedido[];
}) {
  if (!loading && activos.length === 0) return null;

  const getStatusInfo = (estado: string) => {
    if (estado === 'pendiente') {
      return {
        text: 'Pedido Recibido',
        icon: <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />,
      };
    }

    if (estado === 'preparando') {
      return {
        text: 'Preparando ☕',
        icon: <Coffee className="h-4 w-4 text-blue-400" />,
      };
    }

    if (estado === 'listo') {
      return {
        text: '¡Listo para retirar! 🍶',
        icon: <ShoppingBag className="h-4 w-4 text-green-400" />,
      };
    }

    return { text: 'Desconocido', icon: <></> };
  };

  return (
    <div className="space-y-4 mt-6 mb-8">
      {activos.map((pedido) => {
        const status = getStatusInfo(pedido.estado);

        return (
          <Card key={pedido.id} className="dashboard-card border-l-4 border-unemi-orange">
            <CardHeader>
              <CardTitle className="font-aventura text-lg flex justify-between items-center text-white">
                <span className="flex items-center gap-2">
                  {status.icon}
                  {status.text}
                </span>
              </CardTitle>

              <CardDescription className="text-white/70">
                Realizado {new Date(pedido.created_at).toLocaleString('es-EC', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <ul className="list-disc pl-5 text-white/70 text-sm">
                {pedido.items.map((item, idx) => (
                  <li key={idx}>
                    {item.cantidad}x {item.item_nombre}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function PedidosHistorialList({
  user,
  cafeteriaId,
  loading,
  historial,
  onRatingSuccess,
}: {
  user: SessionUser | null;
  cafeteriaId: string | null;
  loading: boolean;
  historial: Pedido[];
  onRatingSuccess: (pedidoId: string) => void;
}) {
  if (loading) {
    return (
      <div className="text-center py-10">
        <History className="h-12 w-12 mx-auto animate-spin text-white/70" />
        <p className="text-white/70 mt-2">Cargando historial...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 mt-6">
      <div>
        <h3 className="font-aventura text-xl font-bold mb-4 text-white">
          Historial de Pedidos
        </h3>

        {historial.length === 0 && (
          <p className="text-white/70">Aún no tienes historial de pedidos.</p>
        )}

        <div className="space-y-4">
          {historial.map((pedido) => (
            <Card
              key={pedido.id}
              className={`dashboard-card transition-all ${
                pedido.calificado
                  ? 'opacity-70'
                  : 'border-2 border-orange-400 bg-orange-400/10 shadow-lg animate-pulse'
              }`}
            >
              <CardHeader>
                {!pedido.calificado && (
                  <span className="inline-block mt-2 text-xs font-semibold px-2 py-1 rounded bg-orange-500 text-white">
                    Pendiente de calificar
                  </span>
                )}

                <CardTitle className="font-aventura text-white/70">Entregado</CardTitle>

                <CardDescription className="text-white/70">
                  Pedido del{' '}
                  {new Date(pedido.created_at).toLocaleString('es-EC', {
                    day: '2-digit',
                    month: 'long',
                  })}
                </CardDescription>
              </CardHeader>

              <CardContent>
                <ul className="list-disc pl-5 text-white/70 text-sm mb-4">
                  {pedido.items.map((item, idx) => (
                    <li key={idx}>
                      {item.cantidad}x {item.item_nombre}
                    </li>
                  ))}
                </ul>

                <RatingDialog
                  user={user}
                  pedidoId={pedido.id}
                  cafeteriaId={cafeteriaId}
                  initialCalificado={pedido.calificado}
                  onRatingSuccess={onRatingSuccess}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function SugerenciasDialog({
  user,
  cafeteriaId,
  triggerAsRow = false,
}: {
  user: SessionUser | null;
  cafeteriaId: string | null;
  triggerAsRow?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user || !mensaje.trim() || !cafeteriaId) return;

    setIsSubmitting(true);

    const { error } = await supabase.from('sugerencias_pwa').insert({
      user_id: user.id,
      cafeteria_id: cafeteriaId,
      mensaje: mensaje.trim(),
    });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Gracias por tu sugerencia' });
      setMensaje('');
      setIsOpen(false);
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerAsRow ? (
          <Button variant="outline" className="w-full justify-start gap-2">
            <MessageSquare className="h-4 w-4" />
            Enviar sugerencia
          </Button>
        ) : (
          <Button variant="ghost" size="icon">
            <MessageSquare className="h-5 w-5" />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="bg-white text-neutral-900">
        <DialogHeader>
          <DialogTitle>Sugerencias</DialogTitle>
        </DialogHeader>

        <Textarea
          placeholder="Escribe tu comentario..."
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
        />

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting || !mensaje.trim()}>
            {isSubmitting ? 'Enviando...' : 'Enviar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RatingDialog({
  user,
  pedidoId,
  cafeteriaId,
  initialCalificado,
  onRatingSuccess,
}: {
  user: SessionUser | null;
  pedidoId: string;
  cafeteriaId: string | null;
  initialCalificado: boolean;
  onRatingSuccess: (pedidoId: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comentario, setComentario] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [yaCalificado, setYaCalificado] = useState(initialCalificado);

  useEffect(() => setYaCalificado(initialCalificado), [initialCalificado]);

  const handleSubmit = async () => {
    if (!user || rating === 0) return;

    setIsSubmitting(true);

    try {
      const { error: ratingError } = await supabase.from('calificaciones_pwa').insert({
        user_id: user.id,
        pedido_id: pedidoId,
        cafeteria_id: cafeteriaId,
        estrellas: rating,
        comentario: comentario.trim(),
      });

      if (ratingError) throw ratingError;

      const { error: updateError } = await supabase
        .from('pedidos_pwa')
        .update({ calificado: true })
        .eq('id', pedidoId);

      if (updateError) throw updateError;

      toast({ title: '¡Gracias!', description: 'Tu calificación anónima ha sido enviada.' });

      setIsOpen(false);
      setYaCalificado(true);
      onRatingSuccess(pedidoId);
    } catch (error: any) {
      if (error.code === '23505') {
        toast({
          title: 'Error',
          description: 'Ya has calificado este pedido.',
          variant: 'destructive',
        });

        setYaCalificado(true);
      } else {
        toast({
          title: 'Error al enviar',
          description: error.message,
          variant: 'destructive',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full" disabled={yaCalificado}>
          {yaCalificado ? 'Calificado' : 'Calificar Servicio'}
        </Button>
      </DialogTrigger>

      <DialogContent className="bg-white text-neutral-900">
        <DialogHeader>
          <DialogTitle className="font-aventura text-2xl text-neutral-900">
            Califica tu Pedido
          </DialogTitle>

          <DialogDescription className="text-neutral-600">
            Tu opinión nos ayuda a mejorar.
          </DialogDescription>
        </DialogHeader>

        {!yaCalificado && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            <p className="font-semibold">🔒 Tu calificación es anónima</p>
            <p className="mt-1 text-blue-700">
              La cafetería no podrá ver tu nombre ni identificar quién realizó esta
              calificación. Puedes compartir tu opinión con total confianza.
            </p>
          </div>
        )}

        {yaCalificado ? (
          <p className="text-neutral-600 py-8 text-center">
            Ya has calificado este pedido. ¡Gracias!
          </p>
        ) : (
          <>
            <div className="py-4 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)}>
                  <Star
                    className={`h-8 w-8 ${
                      rating >= star
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>

            <Textarea
              placeholder="¿Algún comentario adicional? (Opcional)"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              className="bg-gray-100 text-neutral-900"
            />

            <DialogFooter>
              <div className="w-full">
                <Button
                  variant={null as any}
                  className="
                    w-full
                    bg-[#FF6900]
                    hover:bg-[#ff7a1f]
                    text-white
                    font-semibold
                    shadow-lg
                    active:scale-[0.98]
                    transition-all
                    disabled:opacity-50
                  "
                  onClick={handleSubmit}
                  disabled={isSubmitting || rating === 0}
                >
                  {isSubmitting
                    ? 'Enviando...'
                    : `Enviar Calificación (${rating} Estrellas)`}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function BirthdayModal({
  isOpen,
  onClose,
  name,
}: {
  isOpen: boolean;
  onClose: () => void;
  name: string;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white text-neutral-900 overflow-hidden p-0">
        <div className="p-8 text-center space-y-4">
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
          >
            <Cake className="h-16 w-16 text-unemi-orange mx-auto" />
          </motion.div>

          <DialogTitle className="font-aventura text-3xl text-neutral-900">
            ¡Feliz Cumpleaños, {name}!
          </DialogTitle>

          <DialogDescription className="text-neutral-600">
            ¡De parte de toda la cafetería, te deseamos un día increíble! 🎈
          </DialogDescription>
        </div>

        <DialogFooter className="p-4 bg-gray-50">
          <Button variant="secondary" className="w-full" onClick={onClose}>
            ¡Felicidades!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}