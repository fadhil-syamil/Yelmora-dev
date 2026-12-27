'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { applyRemote, type AppSite, type Bundle, type Service } from '@/lib/data';
import { fetchRemoteData, isSupabaseConfigured } from '@/lib/supabase';

type DataContextValue = {
  /** Data situs (brand, kontak, hero, faq, garansi, ...). */
  site: AppSite;
  /** Daftar layanan. */
  services: Service[];
  /** Daftar paket hemat. */
  bundles: Bundle[];
  /** True kalau data live dari Supabase sudah masuk. */
  isLive: boolean;
  /** True kalau Supabase belum dikonfigurasi (pakai data statis). */
  isOffline: boolean;
};

const DataContext = createContext<DataContextValue | null>(null);

/**
 * Sumber data untuk seluruh halaman.
 *
 * Render pertama memakai data dari snapshot (sudah ikut ter-render di HTML,
 * jadi cepat dan tidak ada layout shift). Setelah halaman termuat, data
 * terbaru diambil dari Supabase lalu dipakai untuk memperbarui tampilan.
 * Kalau Supabase gagal / belum diisi, snapshot tetap ditampilkan tanpa error.
 */
export function DataProvider({
  initialSite,
  initialServices,
  initialBundles,
  children,
}: {
  initialSite: AppSite;
  initialServices: Service[];
  initialBundles: Bundle[];
  children: ReactNode;
}) {
  const [site, setSite] = useState(initialSite);
  const [services, setServices] = useState(initialServices);
  const [bundles, setBundles] = useState(initialBundles);
  const [isLive, setIsLive] = useState(false);
  const [isOffline, setIsOffline] = useState(!isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let cancelled = false;

    fetchRemoteData()
      .then((snapshot) => {
        if (cancelled || !snapshot) return;
        const next = applyRemote(snapshot);
        setSite(next.site);
        setServices(next.services);
        setBundles(next.bundles);
        setIsLive(true);
      })
      .catch(() => {
        // Gagal? Tinggal tampilkan data snapshot, tanpa error ke pengguna.
        if (!cancelled) setIsOffline(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({ site, services, bundles, isLive, isOffline }),
    [site, services, bundles, isLive, isOffline],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData() harus dipakai di dalam <DataProvider>');
  }
  return context;
}

/** Data situs saja. */
export function useSite(): AppSite {
  return useData().site;
}

/** Daftar layanan saja. */
export function useServices(): Service[] {
  return useData().services;
}

/** Daftar paket hemat saja. */
export function useBundles(): Bundle[] {
  return useData().bundles;
}
