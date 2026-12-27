'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { getAdminClient, checkIsAdmin } from '@/lib/supabase-admin';
import {
  ORDER_STATUSES,
  STATUS_BADGE_CLASS,
  STATUS_LABEL,
  type OrderStatus,
} from '@/lib/order-status';
import { type OrderRow } from '@/lib/orders';
import { adminOrderMessage, waUrl } from '@/lib/whatsapp';
import { ClockIcon, ShieldIcon, WhatsAppIcon } from '@/components/icons';

// Types
type ServiceRow = {
  id: string;
  category_id: string | null;
  name: string;
  description: string;
  price_type: 'fixed' | 'per1000' | 'consult';
  price: number;
  min_qty: number;
  max_qty: number;
  eta: string;
  warranty: string;
  badges: string[];
  popular: boolean;
  active: boolean;
  payment: string;
  rules?: string[];
  needs_info?: string;
  processing_hours?: string;
  image_url: string | null;
  sort_order: number;
};

type CategoryRow = {
  id: string;
  name: string;
  description: string;
  sort_order: number;
  active: boolean;
};

type TestimonialRow = {
  id: string;
  name: string;
  role: string;
  quote: string;
  approved: boolean;
  sort_order: number;
};

type SiteSettingsState = {
  brand: string;
  tagline: string;
  whatsapp: string;
  instagram: string;
  siteUrl: string;
  addressLine: string;
  announcement: string;
};

/** Tanggal pesanan dalam format Indonesia, misal "12 Nov 2026, 14:32". */
function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/** Dropdown ubah status pesanan. */
function OrderStatusSelect({
  value,
  onChange,
}: {
  value: OrderStatus;
  onChange: (next: OrderStatus) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as OrderStatus)}
      aria-label="Ubah status pesanan"
      className="rounded-lg border border-navy-700 bg-navy-800 px-2.5 py-1.5 text-xs font-medium text-white focus:border-sky-400 focus:outline-none"
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status} value={status} className="bg-navy-800">
          {STATUS_LABEL[status]}
        </option>
      ))}
    </select>
  );
}

export default function AdminPage() {
  const [supabase, setSupabase] = useState<ReturnType<typeof getAdminClient> | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Active Tab: 'services' | 'categories' | 'testimonials' | 'orders' | 'settings'
  const [tab, setTab] = useState<'services' | 'categories' | 'testimonials' | 'orders' | 'settings'>(
    'services',
  );

  // Data states
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'all'>('all');
  const [settings, setSettings] = useState<SiteSettingsState>({
    brand: 'Yelmora',
    tagline: 'Layanan digital untuk kreator, UMKM, dan olshop',
    whatsapp: '6285180835846',
    instagram: 'yelmora',
    siteUrl: 'https://namadomain.com',
    addressLine: 'Bandung, Indonesia',
    announcement: '',
  });

  // Feedback banner / Toast
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal State for Service
  const [serviceModal, setServiceModal] = useState<{
    open: boolean;
    isEdit: boolean;
    data: Partial<ServiceRow>;
  }>({
    open: false,
    isEdit: false,
    data: {},
  });

  // Modal State for Category
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    isEdit: boolean;
    data: Partial<CategoryRow>;
  }>({
    open: false,
    isEdit: false,
    data: {},
  });

  // Modal State for Testimonial
  const [testimonialModal, setTestimonialModal] = useState<{
    open: boolean;
    isEdit: boolean;
    data: Partial<TestimonialRow>;
  }>({
    open: false,
    isEdit: false,
    data: {},
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Init client & check auth session
  useEffect(() => {
    try {
      const client = getAdminClient();
      setSupabase(client);

      const initAuth = async () => {
        const { data } = await client.auth.getSession();
        if (data.session?.user) {
          setUser(data.session.user);
          const adminStatus = await checkIsAdmin(client);
          setIsAdmin(adminStatus);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
        setLoading(false);
      };

      initAuth();

      const { data: listener } = client.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          const adminStatus = await checkIsAdmin(client);
          setIsAdmin(adminStatus);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      });

      return () => {
        listener.subscription.unsubscribe();
      };
    } catch (err: any) {
      setAuthError(err.message || 'Gagal menginisialisasi Supabase');
      setLoading(false);
    }
  }, []);

  // Fetch data when authenticated admin
  const loadData = async () => {
    if (!supabase || !isAdmin) return;
    try {
      const [catRes, srvRes, testRes, setRes, ordRes] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('services').select('*').order('sort_order', { ascending: true }),
        supabase.from('testimonials').select('*').order('sort_order', { ascending: true }),
        supabase.from('site_settings').select('*'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      ]);

      if (catRes.data) setCategories(catRes.data);
      if (srvRes.data) setServices(srvRes.data);
      if (testRes.data) setTestimonials(testRes.data);
      if (ordRes.data) setOrders(ordRes.data as OrderRow[]);
      if (setRes.data) {
        const newSettings = { ...settings };
        for (const row of setRes.data) {
          if (row.key in newSettings) {
            (newSettings as any)[row.key] = typeof row.value === 'string' ? row.value : JSON.stringify(row.value);
          }
        }
        setSettings(newSettings);
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal memuat data dari database', 'error');
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin, supabase]);

  // Pesanan baru langsung muncul tanpa perlu refresh.
  // Kalau realtime belum diaktifkan di Supabase, tombol "Muat ulang" tetap dipakai.
  useEffect(() => {
    if (!supabase || !isAdmin) return;

    const channel = supabase
      .channel('orders-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          const next = payload.new as OrderRow | undefined;
          if (!next?.id) return;

          setOrders((prev) => {
            const without = prev.filter((o) => o.id !== next.id);
            if (payload.eventType === 'DELETE') return without;
            return [next, ...without];
          });

          if (payload.eventType === 'INSERT') {
            showToast(`Pesanan baru: ${next.code || next.service_name}`);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, isAdmin]);

  // Ubah status pesanan (pending → diproses → selesai / dibatalkan)
  const handleUpdateOrderStatus = async (id: string, status: OrderStatus) => {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;

      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      showToast(`Status pesanan diubah ke ${STATUS_LABEL[status]}`);
    } catch (err: any) {
      showToast(err.message || 'Gagal mengubah status pesanan', 'error');
    }
  };

  // Pesanan sesuai filter status aktif.
  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (data.user) {
        setUser(data.user);
        const adminStatus = await checkIsAdmin(supabase);
        if (!adminStatus) {
          setIsAdmin(false);
          setAuthError('Akun berhasil login, tapi belum terdaftar di tabel `admins` database.');
          await supabase.auth.signOut();
        } else {
          setIsAdmin(true);
          showToast('Login berhasil sebagai Admin');
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Login gagal');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    showToast('Telah keluar dari sesi admin');
  };

  // Upload image to Supabase Storage bucket 'media'
  const handleImageUpload = async (file: File) => {
    if (!supabase) return;
    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const cleanFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
      const filePath = cleanFileName;

      const { error: uploadError } = await supabase.storage.from('media').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('media').getPublicUrl(filePath);
      if (data?.publicUrl) {
        setServiceModal((prev) => ({
          ...prev,
          data: { ...prev.data, image_url: data.publicUrl },
        }));
        showToast('Gambar berhasil diunggah ke storage');
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal mengunggah gambar', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  // Save Service
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const d = serviceModal.data;
    if (!d.id || !d.name) {
      showToast('ID dan Nama layanan wajib diisi', 'error');
      return;
    }

    try {
      const payload: Partial<ServiceRow> = {
        id: d.id.trim(),
        name: d.name.trim(),
        category_id: d.category_id || null,
        description: d.description || '',
        price_type: d.price_type || 'fixed',
        price: d.price_type === 'consult' ? 0 : Number(d.price) || 0,
        min_qty: Number(d.min_qty) || 1,
        max_qty: Number(d.max_qty) || 1,
        eta: d.eta || '',
        warranty: d.warranty || '',
        badges: Array.isArray(d.badges) ? d.badges : typeof d.badges === 'string' ? (d.badges as string).split(',').map((s) => s.trim()).filter(Boolean) : [],
        popular: Boolean(d.popular),
        active: d.active !== undefined ? Boolean(d.active) : true,
        payment: d.payment || 'di awal',
        rules: Array.isArray(d.rules) ? d.rules : typeof d.rules === 'string' ? (d.rules as string).split(',').map((s) => s.trim()).filter(Boolean) : [],
        needs_info: d.needs_info || '',
        processing_hours: d.processing_hours || '',
        image_url: d.image_url || null,
        sort_order: Number(d.sort_order) || 0,
      };

      if (serviceModal.isEdit) {
        const { error } = await supabase.from('services').update(payload).eq('id', payload.id);
        if (error) throw error;
        showToast(`Layanan "${payload.name}" berhasil diperbarui`);
      } else {
        const { error } = await supabase.from('services').insert(payload);
        if (error) throw error;
        showToast(`Layanan baru "${payload.name}" berhasil ditambahkan`);
      }

      setServiceModal({ open: false, isEdit: false, data: {} });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menyimpan layanan', 'error');
    }
  };

  // Toggle quick switches
  const handleToggleServiceActive = async (service: ServiceRow) => {
    if (!supabase) return;
    const nextVal = !service.active;
    try {
      const { error } = await supabase.from('services').update({ active: nextVal }).eq('id', service.id);
      if (error) throw error;
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, active: nextVal } : s)));
      showToast(`Status layanan diubah ke ${nextVal ? 'Aktif' : 'Nonaktif'}`);
    } catch (err: any) {
      showToast(err.message || 'Gagal mengubah status', 'error');
    }
  };

  const handleToggleServicePopular = async (service: ServiceRow) => {
    if (!supabase) return;
    const nextVal = !service.popular;
    try {
      const { error } = await supabase.from('services').update({ popular: nextVal }).eq('id', service.id);
      if (error) throw error;
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, popular: nextVal } : s)));
      showToast(`Tag Populer ${nextVal ? 'ditambahkan' : 'dihapus'}`);
    } catch (err: any) {
      showToast(err.message || 'Gagal mengubah status populer', 'error');
    }
  };

  // Delete Service
  const handleDeleteService = async (id: string, name: string) => {
    if (!supabase) return;
    if (!confirm(`Hapus layanan "${name}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
      const { error } = await supabase.from('services').delete().eq('id', id);
      if (error) throw error;
      setServices((prev) => prev.filter((s) => s.id !== id));
      showToast(`Layanan "${name}" telah dihapus`);
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus layanan', 'error');
    }
  };

  // Save Category
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const d = categoryModal.data;
    if (!d.id || !d.name) {
      showToast('ID dan Nama kategori wajib diisi', 'error');
      return;
    }

    try {
      const payload = {
        id: d.id.trim(),
        name: d.name.trim(),
        description: d.description || '',
        sort_order: Number(d.sort_order) || 0,
        active: d.active !== undefined ? Boolean(d.active) : true,
      };

      if (categoryModal.isEdit) {
        const { error } = await supabase.from('categories').update(payload).eq('id', payload.id);
        if (error) throw error;
        showToast(`Kategori "${payload.name}" diperbarui`);
      } else {
        const { error } = await supabase.from('categories').insert(payload);
        if (error) throw error;
        showToast(`Kategori "${payload.name}" ditambahkan`);
      }

      setCategoryModal({ open: false, isEdit: false, data: {} });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menyimpan kategori', 'error');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!supabase) return;
    if (!confirm(`Hapus kategori "${name}"? Layanan dalam kategori ini akan menjadi uncategorized.`)) return;
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast(`Kategori "${name}" dihapus`);
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus kategori', 'error');
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    try {
      const updates = [
        { key: 'brand', value: settings.brand },
        { key: 'tagline', value: settings.tagline },
        { key: 'whatsapp', value: settings.whatsapp },
        { key: 'instagram', value: settings.instagram },
        { key: 'siteUrl', value: settings.siteUrl },
        { key: 'addressLine', value: settings.addressLine },
        { key: 'announcement', value: settings.announcement },
      ];

      for (const item of updates) {
        const { error } = await supabase
          .from('site_settings')
          .upsert({ key: item.key, value: JSON.stringify(item.value), active: true }, { onConflict: 'key' });
        if (error) throw error;
      }

      showToast('Pengaturan situs berhasil disimpan');
    } catch (err: any) {
      showToast(err.message || 'Gagal menyimpan pengaturan', 'error');
    }
  };

  // Save Testimonial
  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const d = testimonialModal.data;
    if (!d.name || !d.quote) {
      showToast('Nama dan Quote testimoni wajib diisi', 'error');
      return;
    }

    try {
      const payload = {
        id: d.id || `testi-${Date.now()}`,
        name: d.name.trim(),
        role: d.role || '',
        quote: d.quote.trim(),
        approved: d.approved !== undefined ? Boolean(d.approved) : true,
        sort_order: Number(d.sort_order) || 0,
      };

      if (testimonialModal.isEdit) {
        const { error } = await supabase.from('testimonials').update(payload).eq('id', payload.id);
        if (error) throw error;
        showToast('Testimoni diperbarui');
      } else {
        const { error } = await supabase.from('testimonials').insert(payload);
        if (error) throw error;
        showToast('Testimoni baru ditambahkan');
      }

      setTestimonialModal({ open: false, isEdit: false, data: {} });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menyimpan testimoni', 'error');
    }
  };

  const handleToggleTestimonialApproved = async (item: TestimonialRow) => {
    if (!supabase) return;
    const nextVal = !item.approved;
    try {
      const { error } = await supabase.from('testimonials').update({ approved: nextVal }).eq('id', item.id);
      if (error) throw error;
      setTestimonials((prev) => prev.map((t) => (t.id === item.id ? { ...t, approved: nextVal } : t)));
      showToast(`Status testimoni diubah ke ${nextVal ? 'Approved' : 'Pending'}`);
    } catch (err: any) {
      showToast(err.message || 'Gagal mengubah status', 'error');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!supabase) return;
    if (!confirm('Hapus testimoni ini?')) return;
    try {
      const { error } = await supabase.from('testimonials').delete().eq('id', id);
      if (error) throw error;
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      showToast('Testimoni dihapus');
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus testimoni', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 text-on-navy">
        <div className="text-center">
          <div className="inline-block h-8 w-8 motion-safe:animate-spin rounded-full border-4 border-sky-400 border-t-transparent mb-3" />
          <p className="text-sm text-on-navy-dim">Memuat dashboard admin...</p>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 p-4 text-on-navy">
        <div className="w-full max-w-md rounded-2xl border border-navy-800 bg-navy-900/90 p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-6 text-center">
            <span className="inline-block rounded-full bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-400 mb-2">
              PORTAL ADMIN
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white">Yelmora Management</h1>
            <p className="mt-1 text-sm text-on-navy-dim">
              Masuk dengan akun admin yang terdaftar di Supabase
            </p>
          </div>

          {authError && (
            <div className="mb-5 rounded-lg border border-red-500/30 bg-red-950/40 p-3 text-sm text-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1.5">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yelmora.admin@gmail.com"
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-lg bg-sky-400 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-cyan-300 disabled:opacity-50"
            >
              {authLoading ? 'Memeriksa kredensial...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-navy-800 text-center">
            <Link
              href="/"
              className="text-xs text-on-navy-dim hover:text-sky-400 transition"
            >
              ← Kembali ke Beranda Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-navy-950 text-on-navy font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 rounded-lg px-4 py-3 text-sm shadow-xl transition-all ${
            toast.type === 'error'
              ? 'border border-red-500 bg-red-950 text-red-200'
              : 'border border-sky-400 bg-navy-900 text-sky-300'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Top Bar */}
      <header className="border-b border-navy-800 bg-navy-900/80 sticky top-0 z-40 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-sky-400" />
              Yelmora
            </span>
            <span className="rounded bg-sky-400/10 px-2 py-0.5 text-xs font-semibold text-sky-400">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-on-navy-dim hover:text-white transition"
            >
              Lihat Website Live ↗
            </Link>
            <div className="hidden sm:block h-4 w-px bg-navy-800" />
            <span className="text-xs text-on-navy-dim truncate max-w-[150px] sm:max-w-none">
              {user.email}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-md border border-navy-700 bg-navy-800/80 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/40 hover:border-red-500/50 transition"
            >
              Keluar
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl space-x-1 px-4 sm:px-6 overflow-x-auto">
          {[
            { id: 'services', label: `Layanan (${services.length})` },
            { id: 'categories', label: `Kategori (${categories.length})` },
            { id: 'testimonials', label: `Testimoni (${testimonials.length})` },
            { id: 'orders', label: `Pesanan (${orders.length})` },
            { id: 'settings', label: 'Pengaturan Situs' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium transition whitespace-nowrap ${
                tab === t.id
                  ? 'border-sky-400 text-sky-400'
                  : 'border-transparent text-on-navy-dim hover:border-navy-700 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl p-4 sm:p-6 pb-24">
        {/* TAB 1: SERVICES */}
        {tab === 'services' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Daftar Layanan</h2>
                <p className="text-xs text-on-navy-dim">
                  Kelola item katalog, harga, garansi, dan status tampil di website
                </p>
              </div>
              <button
                onClick={() =>
                  setServiceModal({
                    open: true,
                    isEdit: false,
                    data: {
                      id: '',
                      name: '',
                      category_id: categories[0]?.id || '',
                      description: '',
                      price_type: 'fixed',
                      price: 50000,
                      min_qty: 1,
                      max_qty: 1,
                      eta: '1–2 hari',
                      warranty: 'Garansi 30 hari',
                      badges: ['Baru'],
                      popular: false,
                      active: true,
                      sort_order: services.length,
                    },
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
              >
                + Tambah Layanan Baru
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-navy-800 bg-navy-900/60 shadow-lg">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-navy-800 bg-navy-950/50 text-xs uppercase text-on-navy-dim">
                  <tr>
                    <th className="px-4 py-3">Urutan</th>
                    <th className="px-4 py-3">Nama & Kategori</th>
                    <th className="px-4 py-3">Harga</th>
                    <th className="px-4 py-3">Durasi & Garansi</th>
                    <th className="px-4 py-3 text-center">Populer</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-on-navy-dim">
                        Belum ada layanan di database.
                      </td>
                    </tr>
                  ) : (
                    services.map((item) => {
                      const catName = categories.find((c) => c.id === item.category_id)?.name || item.category_id || 'Tanpa Kategori';
                      return (
                        <tr key={item.id} className="hover:bg-navy-800/30 transition">
                          <td className="px-4 py-3 text-xs text-on-navy-dim font-mono">
                            #{item.sort_order}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-white">{item.name}</div>
                            <div className="flex items-center gap-2 text-xs text-on-navy-dim mt-0.5">
                              <span className="rounded bg-navy-800 px-2 py-0.5">{catName}</span>
                              <span className="font-mono text-[11px] text-navy-400">{item.id}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-sky-300">
                              {item.price_type === 'consult'
                                ? 'Konsultasi'
                                : `Rp ${item.price.toLocaleString('id-ID')}`}
                            </div>
                            <div className="text-[11px] text-on-navy-dim">
                              {item.price_type === 'consult'
                                ? 'via WhatsApp'
                                : item.price_type === 'per1000'
                                ? 'per 1.000 unit'
                                : 'harga tetap'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="flex items-center gap-1.5">
                              <ClockIcon width={14} height={14} className="shrink-0" />
                              {item.eta || '-'}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-on-navy-dim">
                              <ShieldIcon width={14} height={14} className="shrink-0" />
                              {item.warranty || '-'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleToggleServicePopular(item)}
                              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                                item.popular
                                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                                  : 'bg-navy-800 text-on-navy-dim border border-navy-700'
                              }`}
                            >
                              {item.popular ? 'Populer' : 'Biasa'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleToggleServiceActive(item)}
                              className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                                item.active
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
                              }`}
                            >
                              {item.active ? 'Aktif' : 'Nonaktif'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  setServiceModal({
                                    open: true,
                                    isEdit: true,
                                    data: item,
                                  })
                                }
                                className="rounded bg-navy-800 px-2.5 py-1 text-xs text-sky-400 hover:bg-navy-700 transition"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteService(item.id, item.name)}
                                className="rounded bg-navy-800 px-2.5 py-1 text-xs text-red-400 hover:bg-red-950/40 transition"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORIES */}
        {tab === 'categories' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Kategori Layanan</h2>
                <p className="text-xs text-on-navy-dim">
                  Kategori dipakai sebagai tombol filter katalog di halaman utama
                </p>
              </div>
              <button
                onClick={() =>
                  setCategoryModal({
                    open: true,
                    isEdit: false,
                    data: {
                      id: '',
                      name: '',
                      description: '',
                      sort_order: categories.length,
                      active: true,
                    },
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
              >
                + Tambah Kategori
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-navy-800 bg-navy-900/60 shadow-lg">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-navy-800 bg-navy-950/50 text-xs uppercase text-on-navy-dim">
                  <tr>
                    <th className="px-4 py-3">Urutan</th>
                    <th className="px-4 py-3">ID (Slug)</th>
                    <th className="px-4 py-3">Nama Kategori</th>
                    <th className="px-4 py-3">Deskripsi</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  {categories.map((c) => (
                    <tr key={c.id} className="hover:bg-navy-800/30 transition">
                      <td className="px-4 py-3 font-mono text-xs text-on-navy-dim">#{c.sort_order}</td>
                      <td className="px-4 py-3 font-mono text-xs text-sky-400">{c.id}</td>
                      <td className="px-4 py-3 font-semibold text-white">{c.name}</td>
                      <td className="px-4 py-3 text-xs text-on-navy-dim">{c.description || '-'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              setCategoryModal({
                                open: true,
                                isEdit: true,
                                data: c,
                              })
                            }
                            className="rounded bg-navy-800 px-2.5 py-1 text-xs text-sky-400 hover:bg-navy-700 transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c.id, c.name)}
                            className="rounded bg-navy-800 px-2.5 py-1 text-xs text-red-400 hover:bg-red-950/40 transition"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: TESTIMONIALS */}
        {tab === 'testimonials' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Testimoni Pelanggan</h2>
                <p className="text-xs text-on-navy-dim">
                  Hanya testimoni berstatus Approved yang akan tampil di halaman depan
                </p>
              </div>
              <button
                onClick={() =>
                  setTestimonialModal({
                    open: true,
                    isEdit: false,
                    data: {
                      id: `testi-${Date.now()}`,
                      name: '',
                      role: '',
                      quote: '',
                      approved: true,
                      sort_order: testimonials.length,
                    },
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
              >
                + Tambah Testimoni
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-navy-800 bg-navy-900/60 p-4 shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-semibold text-white">{t.name}</div>
                      <button
                        onClick={() => handleToggleTestimonialApproved(t)}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                          t.approved
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {t.approved ? 'Approved' : 'Pending'}
                      </button>
                    </div>
                    {t.role && <div className="text-xs text-sky-400 mb-2">{t.role}</div>}
                    <p className="text-xs text-on-navy-dim italic">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-navy-800 pt-3">
                    <button
                      onClick={() =>
                        setTestimonialModal({
                          open: true,
                          isEdit: true,
                          data: t,
                        })
                      }
                      className="rounded bg-navy-800 px-2 py-1 text-xs text-sky-400 hover:bg-navy-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTestimonial(t.id)}
                      className="rounded bg-navy-800 px-2 py-1 text-xs text-red-400 hover:bg-red-950/40"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PESANAN */}
        {tab === 'orders' && (
          <div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Pesanan Masuk</h2>
                <p className="text-xs text-on-navy-dim">
                  Pesanan dari form pemesanan di website. Yang terbaru di atas.
                </p>
              </div>
              <button
                onClick={loadData}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-navy-700 bg-navy-800/70 px-4 py-2.5 text-sm font-medium text-on-navy transition hover:bg-navy-700 hover:text-white"
              >
                Muat ulang
              </button>
            </div>

            {/* Filter status */}
            <div className="mb-5 flex flex-wrap gap-2">
              {(
                [
                  { id: 'all' as const, label: 'Semua' },
                  ...ORDER_STATUSES.map((status) => ({ id: status, label: STATUS_LABEL[status] })),
                ] as const
              ).map((filter) => {
                const count =
                  filter.id === 'all'
                    ? orders.length
                    : orders.filter((o) => o.status === filter.id).length;
                const active = orderFilter === filter.id;

                return (
                  <button
                    key={filter.id}
                    onClick={() => setOrderFilter(filter.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-sky-400 bg-sky-400/15 text-sky-300'
                        : 'border-navy-700 bg-navy-900/60 text-on-navy-dim hover:border-navy-600 hover:text-white'
                    }`}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-navy-800 bg-navy-900/60 px-4 py-10 text-center text-sm text-on-navy-dim">
                {orders.length === 0
                  ? 'Belum ada pesanan masuk.'
                  : 'Tidak ada pesanan dengan status ini.'}
              </div>
            ) : (
              <>
                {/* Tabel (desktop) */}
                <div className="hidden overflow-x-auto rounded-xl border border-navy-800 bg-navy-900/60 shadow-lg lg:block">
                  <table className="w-full min-w-[1180px] text-left text-sm">
                    <thead className="border-b border-navy-800 bg-navy-950/50 text-xs uppercase text-on-navy-dim">
                      <tr>
                        <th className="px-4 py-3">Kode</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Layanan</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3 text-right">Qty</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3">Catatan</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-800/60">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="transition hover:bg-navy-800/30">
                          <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-cyan-300">
                            {order.code || order.id.slice(0, 8).toUpperCase()}
                          </td>
                          <td className="px-4 py-3 text-xs whitespace-nowrap text-on-navy-dim">
                            {formatOrderDate(order.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium whitespace-nowrap text-white">
                              {order.service_name}
                            </div>
                            {order.service_id && (
                              <div className="font-mono text-[11px] whitespace-nowrap text-on-navy-dim">
                                {order.service_id}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium whitespace-nowrap text-white">
                              {order.customer_name}
                            </div>
                            <a
                              href={waUrl(
                                order.customer_whatsapp,
                                adminOrderMessage(settings.brand, {
                                  code: order.code,
                                  serviceName: order.service_name,
                                  qty: order.qty,
                                  totalPrice: order.total_price,
                                  customerName: order.customer_name,
                                  notes: order.notes,
                                }),
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-xs text-sky-400 transition hover:text-cyan-300"
                            >
                              {order.customer_whatsapp}
                            </a>
                            {order.customer_email && (
                              <div className="text-[11px] text-on-navy-dim">{order.customer_email}</div>
                            )}
                            <a
                              href={waUrl(
                                order.customer_whatsapp,
                                adminOrderMessage(settings.brand, {
                                  code: order.code,
                                  serviceName: order.service_name,
                                  qty: order.qty,
                                  totalPrice: order.total_price,
                                  customerName: order.customer_name,
                                  notes: order.notes,
                                }),
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800/70 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-sky-300 transition hover:bg-navy-700 hover:text-white"
                            >
                              <WhatsAppIcon width={14} height={14} />
                              Hubungi via WhatsApp
                            </a>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-white">
                            {order.qty.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-right font-medium whitespace-nowrap text-sky-300 tabular-nums">
                            Rp {order.total_price.toLocaleString('id-ID')}
                          </td>
                          <td className="max-w-[220px] px-4 py-3 text-xs text-on-navy-dim">
                            {order.notes || '-'}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                STATUS_BADGE_CLASS[order.status] ??
                                'border border-navy-700 bg-navy-800 text-on-navy-dim'
                              }`}
                            >
                              {STATUS_LABEL[order.status] ?? order.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <OrderStatusSelect
                              value={order.status}
                              onChange={(next) => handleUpdateOrderStatus(order.id, next)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Kartu (mobile) */}
                <div className="grid gap-3 lg:hidden">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-navy-800 bg-navy-900/60 p-4 shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-mono text-xs text-cyan-300">
                            {order.code || order.id.slice(0, 8).toUpperCase()}
                          </div>
                          <div className="mt-1 font-semibold text-white">{order.service_name}</div>
                          <div className="text-[11px] text-on-navy-dim">
                            {formatOrderDate(order.created_at)}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            STATUS_BADGE_CLASS[order.status] ??
                            'border border-navy-700 bg-navy-800 text-on-navy-dim'
                          }`}
                        >
                          {STATUS_LABEL[order.status] ?? order.status}
                        </span>
                      </div>

                      <dl className="mt-3 space-y-1.5 border-t border-navy-800 pt-3 text-sm">
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-on-navy-dim">Customer</dt>
                          <dd className="text-right text-white">{order.customer_name}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-on-navy-dim">WhatsApp</dt>
                          <dd className="text-right">
                            <a
                              href={waUrl(
                                order.customer_whatsapp,
                                adminOrderMessage(settings.brand, {
                                  code: order.code,
                                  serviceName: order.service_name,
                                  qty: order.qty,
                                  totalPrice: order.total_price,
                                  customerName: order.customer_name,
                                  notes: order.notes,
                                }),
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-xs text-sky-400"
                            >
                              {order.customer_whatsapp}
                            </a>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-on-navy-dim">Jumlah</dt>
                          <dd className="text-right text-white tabular-nums">
                            {order.qty.toLocaleString('id-ID')}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-on-navy-dim">Total</dt>
                          <dd className="text-right font-semibold text-sky-300 tabular-nums">
                            Rp {order.total_price.toLocaleString('id-ID')}
                          </dd>
                        </div>
                        {order.notes && (
                          <div className="flex items-start justify-between gap-3">
                            <dt className="shrink-0 text-on-navy-dim">Catatan</dt>
                            <dd className="text-right text-xs text-white">{order.notes}</dd>
                          </div>
                        )}
                      </dl>

                      <div className="mt-3 flex items-center gap-2 border-t border-navy-800 pt-3">
                        <OrderStatusSelect
                          value={order.status}
                          onChange={(next) => handleUpdateOrderStatus(order.id, next)}
                        />
                        <a
                          href={waUrl(
                            order.customer_whatsapp,
                            adminOrderMessage(settings.brand, {
                              code: order.code,
                              serviceName: order.service_name,
                              qty: order.qty,
                              totalPrice: order.total_price,
                              customerName: order.customer_name,
                              notes: order.notes,
                            }),
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800/70 px-3 py-1.5 text-xs font-medium text-sky-300 transition hover:bg-navy-700 hover:text-white"
                        >
                          <WhatsAppIcon width={13} height={13} />
                          Hubungi via WhatsApp
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {tab === 'settings' && (
          <div className="max-w-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">Pengaturan Informasi Website</h2>
              <p className="text-xs text-on-navy-dim">
                Ubah informasi kontak, nama brand, dan link yang tampil di website
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 rounded-xl border border-navy-800 bg-navy-900/60 p-6 shadow-lg">
              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Nama Brand
                </label>
                <input
                  type="text"
                  value={settings.brand}
                  onChange={(e) => setSettings({ ...settings, brand: e.target.value })}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Tagline Brand
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Nomor WhatsApp (format internasional, tanpa +)
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp}
                    onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                    placeholder="6285180835846"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono"
                  />
                  <span className="text-[11px] text-on-navy-dim mt-1 block">Contoh: 6281234567890</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Username Instagram (tanpa @)
                  </label>
                  <input
                    type="text"
                    value={settings.instagram}
                    onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                    placeholder="yelmora"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Pengumuman / Announcement Bar
                </label>
                <input
                  type="text"
                  value={settings.announcement}
                  onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                  placeholder="Kosongkan jika tidak ada pengumuman"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Alamat / Lokasi (Footer)
                </label>
                <input
                  type="text"
                  value={settings.addressLine}
                  onChange={(e) => setSettings({ ...settings, addressLine: e.target.value })}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Site URL (Domain Website)
                </label>
                <input
                  type="text"
                  value={settings.siteUrl}
                  onChange={(e) => setSettings({ ...settings, siteUrl: e.target.value })}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
                >
                  Simpan Perubahan Pengaturan
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* MODAL: SERVICE (CREATE / EDIT) */}
      {serviceModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-2xl my-8">
            <h3 className="text-lg font-bold text-white mb-4">
              {serviceModal.isEdit ? 'Edit Layanan' : 'Tambah Layanan Baru'}
            </h3>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    ID Unik (Slug, tanpa spasi) *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={serviceModal.isEdit}
                    value={serviceModal.data.id || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, id: e.target.value },
                      }))
                    }
                    placeholder="misal: ig-followers-active"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Kategori *
                  </label>
                  <select
                    value={serviceModal.data.category_id || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, category_id: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Nama Layanan *
                </label>
                <input
                  type="text"
                  required
                  value={serviceModal.data.name || ''}
                  onChange={(e) =>
                    setServiceModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, name: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Followers Instagram 1.000"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={serviceModal.data.description || ''}
                  onChange={(e) =>
                    setServiceModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value },
                    }))
                  }
                  placeholder="Deskripsi layanan yang jelas untuk customer..."
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Tipe Harga
                  </label>
                  <select
                    value={serviceModal.data.price_type || 'fixed'}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, price_type: e.target.value as any },
                      }))
                    }
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="fixed">Harga Tetap (fixed)</option>
                    <option value="per1000">Per 1.000 Unit (per1000)</option>
                    <option value="consult">Konsultasi / Custom (consult)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Harga (Rp) {serviceModal.data.price_type === 'consult' ? '(Konsultasi = Rp 0)' : ''}
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={serviceModal.data.price_type === 'consult'}
                    value={serviceModal.data.price_type === 'consult' ? 0 : serviceModal.data.price ?? 0}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, price: Number(e.target.value) },
                      }))
                    }
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono disabled:opacity-40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={serviceModal.data.sort_order ?? 0}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, sort_order: Number(e.target.value) },
                      }))
                    }
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Sistem Pembayaran
                  </label>
                  <input
                    type="text"
                    value={serviceModal.data.payment || 'di awal'}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, payment: e.target.value },
                      }))
                    }
                    placeholder="misal: di awal / setelah disetujui"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Jam Operasional / Pemrosesan
                  </label>
                  <input
                    type="text"
                    value={serviceModal.data.processing_hours || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, processing_hours: e.target.value },
                      }))
                    }
                    placeholder="misal: 08.00-22.00 WIB"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Info Tambahan dari Pelanggan (needsInfo)
                  </label>
                  <input
                    type="text"
                    value={serviceModal.data.needs_info || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, needs_info: e.target.value },
                      }))
                    }
                    placeholder="misal: Email Spotify atau Link target"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Aturan / Rules (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={
                      Array.isArray(serviceModal.data.rules)
                        ? serviceModal.data.rules.join(', ')
                        : serviceModal.data.rules || ''
                    }
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: {
                          ...prev.data,
                          rules: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    placeholder="misal: 1 perangkat, tidak boleh VPN"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Estimasi Waktu (ETA)
                  </label>
                  <input
                    type="text"
                    value={serviceModal.data.eta || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, eta: e.target.value },
                      }))
                    }
                    placeholder="misal: 1–2 hari atau Instan"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                    Garansi
                  </label>
                  <input
                    type="text"
                    value={serviceModal.data.warranty || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, warranty: e.target.value },
                      }))
                    }
                    placeholder="misal: Garansi refill 30 hari"
                    className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Badges (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={
                    Array.isArray(serviceModal.data.badges)
                      ? serviceModal.data.badges.join(', ')
                      : serviceModal.data.badges || ''
                  }
                  onChange={(e) =>
                    setServiceModal((prev) => ({
                      ...prev,
                      data: {
                        ...prev.data,
                        badges: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      },
                    }))
                  }
                  placeholder="misal: Populer, Promo, Instan"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Gambar / Thumbnail Layanan
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <input
                    type="text"
                    value={serviceModal.data.image_url || ''}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, image_url: e.target.value },
                      }))
                    }
                    placeholder="URL gambar atau upload di samping"
                    className="flex-1 rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono text-xs"
                  />
                  <label className="cursor-pointer rounded-lg border border-navy-700 bg-navy-800 px-3 py-2 text-xs font-medium text-sky-400 hover:bg-navy-700 transition">
                    {uploadingImage ? 'Mengunggah...' : 'Upload File'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={serviceModal.data.active ?? true}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, active: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-navy-700 bg-navy-950 text-sky-400"
                  />
                  <span className="text-sm text-white">Tampilkan di website (Aktif)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={serviceModal.data.popular ?? false}
                    onChange={(e) =>
                      setServiceModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, popular: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-navy-700 bg-navy-950 text-sky-400"
                  />
                  <span className="text-sm text-white">Tandai Populer (Highlight)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setServiceModal({ open: false, isEdit: false, data: {} })}
                  className="rounded-lg border border-navy-700 bg-navy-800 px-4 py-2 text-sm text-on-navy-dim hover:bg-navy-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-400 px-5 py-2 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
                >
                  Simpan Layanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CATEGORY (CREATE / EDIT) */}
      {categoryModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">
              {categoryModal.isEdit ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  ID Kategori (Slug, huruf kecil & minus) *
                </label>
                <input
                  type="text"
                  required
                  disabled={categoryModal.isEdit}
                  value={categoryModal.data.id || ''}
                  onChange={(e) =>
                    setCategoryModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, id: e.target.value },
                    }))
                  }
                  placeholder="misal: desain-branding"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  required
                  value={categoryModal.data.name || ''}
                  onChange={(e) =>
                    setCategoryModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, name: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Desain & Branding"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Deskripsi Kategori (opsional)
                </label>
                <input
                  type="text"
                  value={categoryModal.data.description || ''}
                  onChange={(e) =>
                    setCategoryModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, description: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  value={categoryModal.data.sort_order ?? 0}
                  onChange={(e) =>
                    setCategoryModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, sort_order: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setCategoryModal({ open: false, isEdit: false, data: {} })}
                  className="rounded-lg border border-navy-700 bg-navy-800 px-4 py-2 text-sm text-on-navy-dim hover:bg-navy-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-400 px-5 py-2 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TESTIMONIAL (CREATE / EDIT) */}
      {testimonialModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">
              {testimonialModal.isEdit ? 'Edit Testimoni' : 'Tambah Testimoni'}
            </h3>

            <form onSubmit={handleSaveTestimonial} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Nama Pelanggan *
                </label>
                <input
                  type="text"
                  required
                  value={testimonialModal.data.name || ''}
                  onChange={(e) =>
                    setTestimonialModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, name: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Rina"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Peran / Brand (opsional)
                </label>
                <input
                  type="text"
                  value={testimonialModal.data.role || ''}
                  onChange={(e) =>
                    setTestimonialModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, role: e.target.value },
                    }))
                  }
                  placeholder="Contoh: Owner @tokorina"
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-on-navy-dim uppercase mb-1">
                  Quote Testimoni *
                </label>
                <textarea
                  rows={3}
                  required
                  value={testimonialModal.data.quote || ''}
                  onChange={(e) =>
                    setTestimonialModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, quote: e.target.value },
                    }))
                  }
                  placeholder="Edit fotonya cepat dan rapi banget..."
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="approved-check"
                  checked={testimonialModal.data.approved ?? true}
                  onChange={(e) =>
                    setTestimonialModal((prev) => ({
                      ...prev,
                      data: { ...prev.data, approved: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 rounded border-navy-700 bg-navy-950 text-sky-400"
                />
                <label htmlFor="approved-check" className="text-sm text-white cursor-pointer">
                  Approved (Tampilkan di halaman depan)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy-800">
                <button
                  type="button"
                  onClick={() => setTestimonialModal({ open: false, isEdit: false, data: {} })}
                  className="rounded-lg border border-navy-700 bg-navy-800 px-4 py-2 text-sm text-on-navy-dim hover:bg-navy-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-400 px-5 py-2 text-sm font-semibold text-navy-950 hover:bg-cyan-300 transition"
                >
                  Simpan Testimoni
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
