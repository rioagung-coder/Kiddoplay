import { useState, useEffect, useCallback, FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SunMedium,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { formatWhatsappLocal } from '../utils/storage';

type BuyerSource = 'meta_ads' | 'instagram_organic' | 'manual' | 'webhook';
type BuyerStatus = 'active' | 'blocked';

interface BuyerItem {
  whatsapp: string;
  name: string;
  source: BuyerSource;
  status: BuyerStatus;
  note: string;
  isPinCustomChanged: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  loginCount: number;
}

interface BuyersStats {
  total: number;
  active: number;
  blocked: number;
  loggedIn: number;
  bySource: Record<BuyerSource, number>;
}

interface StorageInfo {
  mode: 'firestore' | 'supabase' | 'local_file';
  persistent: boolean;
  label: string;
  table?: string;
}

interface GeneratedCredential {
  whatsapp: string;
  name: string;
  source: BuyerSource | string;
  generatedPin: string;
  waMessage: string;
  waLink: string;
  isReset?: boolean;
}

const ADMIN_TOKEN_KEY = 'kiddoplay_admin_token_v1';

const SOURCE_LABELS: Record<BuyerSource, string> = {
  meta_ads: 'Meta Ads',
  instagram_organic: 'IG Organik',
  manual: 'Manual / WA',
  webhook: 'Webhook Auto',
};

const SOURCE_STYLES: Record<BuyerSource, string> = {
  meta_ads: 'bg-[#E6F0FC] text-[#1D5CA8] border-[#C5DAF6]',
  instagram_organic: 'bg-[#FCEBF3] text-[#A62E68] border-[#F4C8DD]',
  manual: 'bg-[#F7F3EB] text-[#526E79] border-[#E0D6C5]',
  webhook: 'bg-[#E6F4F1] text-[#1E756B] border-[#C2E3DC]',
};

function formatDateTimeId(iso: string | null): string {
  if (!iso) return 'Belum pernah';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminPanelView() {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [password, setPassword] = useState('');
  const [usingDefaultPassword, setUsingDefaultPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [buyers, setBuyers] = useState<BuyerItem[]>([]);
  const [stats, setStats] = useState<BuyersStats>({
    total: 0,
    active: 0,
    blocked: 0,
    loggedIn: 0,
    bySource: { meta_ads: 0, instagram_organic: 0, manual: 0, webhook: 0 },
  });
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [toast, setToast] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Form mode
  const [addMode, setAddMode] = useState<'single' | 'bulk'>('single');
  const [newWa, setNewWa] = useState('');
  const [newName, setNewName] = useState('');
  const [newSource, setNewSource] = useState<BuyerSource>('meta_ads');
  const [newCustomPin, setNewCustomPin] = useState('');
  const [newNote, setNewNote] = useState('');
  const [bulkLines, setBulkLines] = useState('');
  const [bulkSource, setBulkSource] = useState<BuyerSource>('meta_ads');
  const [submitting, setSubmitting] = useState(false);

  // Latest generated credentials (shown once because server stores scrypt hash only)
  const [generatedResults, setGeneratedResults] = useState<GeneratedCredential[]>([]);
  const [bulkErrors, setBulkErrors] = useState<Array<{ line: string; error: string }>>([]);
  const [copiedKey, setCopiedKey] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3000);
  }, []);

  const handleClearSession = useCallback(() => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setUsingDefaultPassword(false);
    setStorage(null);
  }, []);

  const fetchBuyers = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    setListError('');
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (sourceFilter) params.set('source', sourceFilter);
      if (statusFilter) params.set('status', statusFilter);

      const res = await fetch(`/api/admin/buyers?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        handleClearSession();
        setAuthError('Sesi admin sudah berakhir. Silakan login kembali.');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setListError(data?.error || 'Gagal memuat daftar pembeli.');
        return;
      }

      setBuyers(data.buyers || []);
      if (data.storage) setStorage(data.storage);
      setStats(
        data.stats || {
          total: 0,
          active: 0,
          blocked: 0,
          loggedIn: 0,
          bySource: { meta_ads: 0, instagram_organic: 0, manual: 0, webhook: 0 },
        }
      );
    } catch {
      setListError('Tidak bisa terhubung ke server.');
    } finally {
      setLoadingList(false);
    }
  }, [token, searchQuery, sourceFilter, statusFilter, handleClearSession]);

  useEffect(() => {
    if (!token) return;
    const timer = window.setTimeout(() => {
      fetchBuyers();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [token, fetchBuyers]);

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} berhasil disalin.`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? '' : prev));
      }, 2000);
    } catch {
      showToast('Gagal menyalin otomatis. Silakan salin manual.');
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || 'Login admin gagal.');
        return;
      }
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setToken(data.token);
      setUsingDefaultPassword(Boolean(data.usingDefaultPassword));
      setPassword('');
    } catch {
      setAuthError('Tidak dapat terhubung ke server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    handleClearSession();
  };

  const handleCreateSingle = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setListError('');
    setBulkErrors([]);
    try {
      const res = await fetch('/api/admin/buyers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          whatsapp: newWa,
          name: newName,
          source: newSource,
          customPin: newCustomPin.trim() || undefined,
          note: newNote,
          appUrl: window.location.origin,
        }),
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setListError(data?.error || 'Gagal membuat PIN pembeli.');
        return;
      }
      setGeneratedResults([
        {
          whatsapp: data.buyer.whatsapp,
          name: data.buyer.name,
          source: data.buyer.source,
          generatedPin: data.generatedPin,
          waMessage: data.waMessage,
          waLink: data.waLink,
        },
      ]);
      setNewWa('');
      setNewName('');
      setNewCustomPin('');
      setNewNote('');
      showToast('PIN unik berhasil dibuat!');
      await fetchBuyers();
    } catch {
      setListError('Gagal menghubungi server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateBulk = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setListError('');
    setBulkErrors([]);
    try {
      const res = await fetch('/api/admin/buyers/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lines: bulkLines,
          source: bulkSource,
          appUrl: window.location.origin,
        }),
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setListError(data?.error || 'Gagal memproses batch.');
        return;
      }
      setGeneratedResults(data.created || []);
      setBulkErrors(data.failed || []);
      if ((data.created || []).length > 0) {
        setBulkLines('');
        showToast(`${data.created.length} PIN unik berhasil dibuat!`);
      }
      await fetchBuyers();
    } catch {
      setListError('Gagal menghubungi server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPin = async (buyer: BuyerItem) => {
    if (
      !window.confirm(
        `Buat PIN baru untuk ${formatWhatsappLocal(buyer.whatsapp)}? PIN lama akan langsung tidak berlaku.`
      )
    ) {
      return;
    }
    setListError('');
    try {
      const res = await fetch(`/api/admin/buyers/${encodeURIComponent(buyer.whatsapp)}/reset-pin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appUrl: window.location.origin }),
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setListError(data?.error || 'Gagal reset PIN.');
        return;
      }
      setGeneratedResults([
        {
          whatsapp: data.buyer.whatsapp,
          name: data.buyer.name,
          source: data.buyer.source,
          generatedPin: data.generatedPin,
          waMessage: data.waMessage,
          waLink: data.waLink,
          isReset: true,
        },
      ]);
      showToast('PIN baru berhasil dibuat. Segera kirim ke WA pembeli.');
      await fetchBuyers();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setListError('Gagal menghubungi server.');
    }
  };

  const handleToggleStatus = async (buyer: BuyerItem) => {
    const nextStatus: BuyerStatus = buyer.status === 'active' ? 'blocked' : 'active';
    setListError('');
    try {
      const res = await fetch(`/api/admin/buyers/${encodeURIComponent(buyer.whatsapp)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setListError(data?.error || 'Gagal memperbarui status.');
        return;
      }
      showToast(nextStatus === 'active' ? 'Akses pembeli diaktifkan kembali.' : 'Akses pembeli diblokir.');
      await fetchBuyers();
    } catch {
      setListError('Gagal menghubungi server.');
    }
  };

  const handleDeleteBuyer = async (buyer: BuyerItem) => {
    if (
      !window.confirm(
        `Hapus permanen akses ${formatWhatsappLocal(buyer.whatsapp)}? Nomor ini tidak akan bisa login lagi.`
      )
    ) {
      return;
    }
    setListError('');
    try {
      const res = await fetch(`/api/admin/buyers/${encodeURIComponent(buyer.whatsapp)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setListError(data?.error || 'Gagal menghapus data pembeli.');
        return;
      }
      showToast('Data pembeli berhasil dihapus.');
      await fetchBuyers();
    } catch {
      setListError('Gagal menghubungi server.');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await fetch('/api/admin/buyers/export.csv', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleClearSession();
        return;
      }
      if (!res.ok) {
        setListError('Gagal mengunduh CSV.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kiddoplay-buyers-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('CSV berhasil diunduh.');
    } catch {
      setListError('Gagal mengunduh CSV.');
    }
  };

  // Admin Login Screen
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10 text-[#264653]">
        <div className="w-full max-w-md bg-[#FFFDF9] border border-[#EAE2D3] rounded-3xl p-7 shadow-[0_24px_60px_-20px_rgba(38,70,83,0.18)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-[#2A9D8F] text-white flex items-center justify-center shadow-sm shadow-[#2A9D8F]/25">
              <SunMedium className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none">Panel Admin Kiddo Play</h1>
              <p className="text-xs text-[#526E79] mt-1">
                Kelola PIN Akses unik per Nomor WhatsApp
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold mb-1.5">
                Password Admin
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Masukkan password admin"
                className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-sm focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15"
              />
            </div>

            {authError && (
              <div className="rounded-xl bg-[#FDECE6] border border-[#F2C6B8] px-3.5 py-2.5 text-xs font-medium text-[#B84C27]">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] disabled:opacity-60 text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
            >
              {authLoading ? 'Memverifikasi...' : 'Masuk Panel Admin'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#EAE2D3] flex items-center justify-between text-xs">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-[#526E79] hover:text-[#264653] font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Aplikasi
            </a>
            <span className="text-[#8A9EA6]">Meta Ads · IG Organik</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#264653] px-4 py-6 md:px-8 md:py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#FFFDF9] border border-[#EAE2D3] rounded-3xl p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#2A9D8F] text-white flex items-center justify-center shrink-0">
              <SunMedium className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">Panel Admin Akses Pembeli</h1>
              <p className="text-xs text-[#526E79] mt-0.5">
                Generate & kelola PIN 6 digit unik untuk setiap nomor WhatsApp
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              className="h-10 px-3.5 rounded-xl bg-[#F7F3EB] hover:bg-[#EFE8DB] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Buka App
            </a>
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 px-3.5 rounded-xl bg-[#E6F4F1] hover:bg-[#D5ECE7] text-[#1E756B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="h-10 px-3.5 rounded-xl bg-[#FDECE6] hover:bg-[#FBDCD0] text-[#B84C27] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </header>

        {storage && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
              storage.persistent
                ? 'bg-[#E6F4F1] border-[#A8DAD0] text-[#15574F]'
                : 'bg-[#FEF1E4] border-[#F2CFA8] text-[#7D4B16]'
            }`}
          >
            <Database className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Status Database: {storage.label}</strong>
              {storage.persistent ? (
                <span>
                  {' '}
                  — Data pembeli & PIN aman tersimpan permanen di tabel{' '}
                  <code>{storage.table || 'kiddoplay_buyers'}</code>.
                </span>
              ) : (
                <span>
                  {' '}
                  — Atur <code>SUPABASE_URL</code> dan <code>SUPABASE_SECRET_KEY</code> di
                  Settings → Secrets agar data tidak hilang saat server restart/redeploy.
                </span>
              )}
            </div>
          </div>
        )}

        {usingDefaultPassword && (
          <div className="rounded-2xl bg-[#FCF5DE] border border-[#EFE0A8] px-4 py-3 text-xs text-[#7F6111] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Mode Testing:</strong> Anda login memakai password default dev (
              <code className="font-bold">kiddoplay-admin</code>). Sebelum deploy ke publik/Meta
              Ads, wajib atur environment variable <code>ADMIN_PASSWORD</code> di server.
            </div>
          </div>
        )}

        {/* Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-2xl p-4">
            <div className="text-[11px] font-semibold text-[#6B848E] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#2A9D8F]" /> Total Pembeli
            </div>
            <div className="text-2xl font-bold mt-1 tabular-nums">{stats.total}</div>
          </div>
          <div className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-2xl p-4">
            <div className="text-[11px] font-semibold text-[#6B848E] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1E756B]" /> Aktif
            </div>
            <div className="text-2xl font-bold mt-1 tabular-nums text-[#1E756B]">{stats.active}</div>
          </div>
          <div className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-2xl p-4">
            <div className="text-[11px] font-semibold text-[#6B848E] flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#F4A261]" /> Sudah Login
            </div>
            <div className="text-2xl font-bold mt-1 tabular-nums text-[#B25E21]">
              {stats.loggedIn}
            </div>
          </div>
          <div className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-2xl p-4">
            <div className="text-[11px] font-semibold text-[#6B848E]">Dari Meta Ads</div>
            <div className="text-2xl font-bold mt-1 tabular-nums text-[#1D5CA8]">
              {stats.bySource.meta_ads || 0}
            </div>
          </div>
          <div className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-2xl p-4 col-span-2 lg:col-span-1">
            <div className="text-[11px] font-semibold text-[#6B848E]">Dari IG Organik</div>
            <div className="text-2xl font-bold mt-1 tabular-nums text-[#A62E68]">
              {stats.bySource.instagram_organic || 0}
            </div>
          </div>
        </section>

        {/* Newly Generated PINs (one-time display) */}
        {generatedResults.length > 0 && (
          <section className="bg-[#E6F4F1] border border-[#A8DAD0] rounded-3xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#15574F]">
                  {generatedResults.length === 1
                    ? generatedResults[0].isReset
                      ? 'PIN Baru Berhasil Dibuat'
                      : 'PIN Akses Unik Siap Dikirim ke Pembeli!'
                    : `${generatedResults.length} PIN Unik Berhasil Dibuat`}
                </h2>
                <p className="text-xs text-[#2B6E66] mt-0.5">
                  Demi keamanan, server hanya menyimpan versi terenkripsi (hash). Salin atau kirim
                  sekarang ke WhatsApp pembeli.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGeneratedResults([]);
                  setBulkErrors([]);
                }}
                className="text-xs font-bold text-[#15574F] hover:underline cursor-pointer shrink-0"
              >
                Tutup
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {generatedResults.map((item) => (
                <div
                  key={`${item.whatsapp}-${item.generatedPin}`}
                  className="bg-white border border-[#C2E3DC] rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#264653]">
                        {item.name || 'Pembeli'}
                      </div>
                      <div className="text-xs text-[#526E79] tabular-nums">
                        {formatWhatsappLocal(item.whatsapp)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-[#6B848E] uppercase">
                        PIN 6 Digit
                      </div>
                      <div className="text-2xl font-extrabold tracking-[0.18em] text-[#2A9D8F] tabular-nums">
                        {item.generatedPin}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(item.generatedPin, `pin-${item.whatsapp}`, 'PIN')
                      }
                      className="h-9 px-3 rounded-xl bg-[#F7F3EB] hover:bg-[#EFE8DB] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === `pin-${item.whatsapp}` ? (
                        <Check className="w-3.5 h-3.5 text-[#1E756B]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Salin PIN
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(item.waMessage, `msg-${item.whatsapp}`, 'Pesan WhatsApp')
                      }
                      className="h-9 px-3 rounded-xl bg-[#E6F4F1] hover:bg-[#D5ECE7] text-[#1E756B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === `msg-${item.whatsapp}` ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <MessageCircle className="w-3.5 h-3.5" />
                      )}
                      Salin Pesan WA
                    </button>
                    <a
                      href={item.waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-3 rounded-xl bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Kirim ke WA
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {bulkErrors.length > 0 && (
              <div className="rounded-xl bg-[#FDECE6] border border-[#F2C6B8] p-3 text-xs text-[#B84C27] space-y-1">
                <div className="font-bold">Baris yang dilewati ({bulkErrors.length}):</div>
                {bulkErrors.map((err, idx) => (
                  <div key={idx}>
                    <code>{err.line}</code> — {err.error}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Add Buyer Form */}
        <section className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Tambah Pembeli & Generate PIN Unik</h2>
              <p className="text-xs text-[#526E79]">
                Format nomor otomatis dinormalisasi (<code>0812...</code>, <code>62812...</code>,{' '}
                <code>+62812...</code>).
              </p>
            </div>
            <div className="inline-flex bg-[#F7F3EB] rounded-xl p-1 border border-[#EAE2D3]">
              <button
                type="button"
                onClick={() => setAddMode('single')}
                className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  addMode === 'single' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#6B848E]'
                }`}
              >
                1 Pembeli
              </button>
              <button
                type="button"
                onClick={() => setAddMode('bulk')}
                className={`h-8 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  addMode === 'bulk' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#6B848E]'
                }`}
              >
                Batch (Banyak)
              </button>
            </div>
          </div>

          {addMode === 'single' ? (
            <form onSubmit={handleCreateSingle} className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold mb-1">Nomor WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={newWa}
                  onChange={(e) => setNewWa(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#DFD5C3] text-sm tabular-nums focus:outline-none focus:border-[#2A9D8F]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold mb-1">Nama Pembeli</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Mis. Bunda Sinta"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#DFD5C3] text-sm focus:outline-none focus:border-[#2A9D8F]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Sumber Order</label>
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value as BuyerSource)}
                  className="w-full h-11 px-3 rounded-xl bg-white border border-[#DFD5C3] text-sm focus:outline-none focus:border-[#2A9D8F]"
                >
                  <option value="meta_ads">Meta Ads</option>
                  <option value="instagram_organic">IG Organik</option>
                  <option value="manual">Manual / WA</option>
                  <option value="webhook">Webhook</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">PIN Manual (opsional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={newCustomPin}
                  onChange={(e) => setNewCustomPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Acak otomatis"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#DFD5C3] text-sm tabular-nums focus:outline-none focus:border-[#2A9D8F]"
                />
              </div>
              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-[#2A9D8F] hover:bg-[#218075] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Buat PIN
                </button>
              </div>
              <div className="md:col-span-12">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Catatan opsional (mis. ID order Lynk.id / kampanye iklan Meta Ads)"
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#DFD5C3] text-xs focus:outline-none focus:border-[#2A9D8F]"
                />
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreateBulk} className="space-y-3">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-9">
                  <label className="block text-xs font-semibold mb-1">
                    Daftar Nomor (1 baris 1 pembeli: <code>0812xxx</code> atau{' '}
                    <code>0812xxx, Nama Pembeli</code>)
                  </label>
                  <textarea
                    rows={4}
                    value={bulkLines}
                    onChange={(e) => setBulkLines(e.target.value)}
                    placeholder={'081234567890, Bunda Dina\n085612345678, Bunda Rina\n6281398765432, Ayah Budi | instagram_organic'}
                    className="w-full p-3.5 rounded-xl bg-white border border-[#DFD5C3] text-xs font-mono focus:outline-none focus:border-[#2A9D8F]"
                  />
                </div>
                <div className="md:col-span-3 flex flex-col justify-between gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Sumber Default</label>
                    <select
                      value={bulkSource}
                      onChange={(e) => setBulkSource(e.target.value as BuyerSource)}
                      className="w-full h-11 px-3 rounded-xl bg-white border border-[#DFD5C3] text-sm focus:outline-none focus:border-[#2A9D8F]"
                    >
                      <option value="meta_ads">Meta Ads</option>
                      <option value="instagram_organic">IG Organik</option>
                      <option value="manual">Manual / WA</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !bulkLines.trim()}
                    className="w-full h-11 rounded-xl bg-[#2A9D8F] hover:bg-[#218075] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Generate Semua
                  </button>
                </div>
              </div>
            </form>
          )}

          {listError && (
            <div className="rounded-xl bg-[#FDECE6] border border-[#F2C6B8] px-3.5 py-2.5 text-xs font-medium text-[#B84C27]">
              {listError}
            </div>
          )}
        </section>

        {/* Buyers Table */}
        <section className="bg-[#FFFDF9] border border-[#EAE2D3] rounded-3xl p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#8FA2AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor WA, nama, atau catatan..."
                className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-[#DFD5C3] text-xs focus:outline-none focus:border-[#2A9D8F]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="h-10 px-3 rounded-xl bg-white border border-[#DFD5C3] text-xs font-semibold focus:outline-none focus:border-[#2A9D8F]"
              >
                <option value="">Semua Sumber</option>
                <option value="meta_ads">Meta Ads</option>
                <option value="instagram_organic">IG Organik</option>
                <option value="manual">Manual / WA</option>
                <option value="webhook">Webhook</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-xl bg-white border border-[#DFD5C3] text-xs font-semibold focus:outline-none focus:border-[#2A9D8F]"
              >
                <option value="">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="blocked">Diblokir</option>
              </select>
              <button
                type="button"
                onClick={fetchBuyers}
                disabled={loadingList}
                aria-label="Muat ulang"
                className="h-10 w-10 rounded-xl bg-[#F7F3EB] hover:bg-[#EFE8DB] flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {buyers.length === 0 ? (
            <div className="text-center py-10 text-sm text-[#6B848E] border border-dashed border-[#DFD5C3] rounded-2xl">
              {loadingList
                ? 'Memuat daftar pembeli...'
                : 'Belum ada pembeli terdaftar. Tambahkan nomor WhatsApp pertama di formulir atas.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE2D3] text-[#6B848E] uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 pr-3">WhatsApp & Nama</th>
                    <th className="py-2.5 px-3">Sumber</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Aktivitas Login</th>
                    <th className="py-2.5 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E9DC]">
                  {buyers.map((buyer) => (
                    <tr key={buyer.whatsapp} className="hover:bg-[#FAF6EE]/60">
                      <td className="py-3 pr-3 align-top">
                        <div className="font-bold text-[#264653] tabular-nums">
                          {formatWhatsappLocal(buyer.whatsapp)}
                        </div>
                        <div className="text-[#526E79]">{buyer.name || '—'}</div>
                        {buyer.note && (
                          <div className="text-[11px] text-[#8A9EA6] mt-0.5 max-w-xs truncate">
                            {buyer.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 align-top">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-lg border text-[11px] font-bold ${SOURCE_STYLES[buyer.source]}`}
                        >
                          {SOURCE_LABELS[buyer.source]}
                        </span>
                      </td>
                      <td className="py-3 px-3 align-top">
                        {buyer.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E6F4F1] text-[#1E756B] text-[11px] font-bold">
                            <ShieldCheck className="w-3 h-3" /> Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FDECE6] text-[#B84C27] text-[11px] font-bold">
                            <UserX className="w-3 h-3" /> Diblokir
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 align-top text-[#526E79]">
                        <div className="tabular-nums font-semibold">{buyer.loginCount}× login</div>
                        <div className="text-[11px] text-[#8A9EA6]">
                          {formatDateTimeId(buyer.lastLoginAt)}
                        </div>
                      </td>
                      <td className="py-3 pl-3 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleResetPin(buyer)}
                            title="Reset & Generate PIN baru"
                            className="h-8 px-2.5 rounded-lg bg-[#FEF1E4] hover:bg-[#FCE3CA] text-[#B25E21] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Reset PIN
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(buyer)}
                            title={buyer.status === 'active' ? 'Blokir akses' : 'Aktifkan akses'}
                            className={`h-8 px-2.5 rounded-lg font-bold cursor-pointer ${
                              buyer.status === 'active'
                                ? 'bg-[#F7F3EB] hover:bg-[#EFE8DB] text-[#526E79]'
                                : 'bg-[#E6F4F1] hover:bg-[#D5ECE7] text-[#1E756B]'
                            }`}
                          >
                            {buyer.status === 'active' ? 'Blokir' : 'Aktifkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBuyer(buyer)}
                            aria-label="Hapus pembeli"
                            className="h-8 w-8 rounded-lg bg-[#FDECE6] hover:bg-[#FBDCD0] text-[#B84C27] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Webhook Info Note */}
        <section className="bg-[#F7F3EB] border border-[#EAE2D3] rounded-2xl p-4 text-xs text-[#526E79] leading-relaxed">
          <strong className="text-[#264653]">Tips Otomasi Meta Ads & Lynk.id / Mayar:</strong>{' '}
          Backend sudah menyediakan endpoint <code>POST /api/webhook/order</code> (dengan header{' '}
          <code>x-webhook-secret</code>). Saat nanti terhubung ke Make/Zapier/webhook payment
          gateway, setiap pembayaran masuk bisa otomatis membuat PIN unik dan mengirimkannya ke WA
          pembeli.
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#264653] text-white px-4 py-3 rounded-2xl shadow-lg text-xs font-semibold animate-pop-in">
          {toast}
        </div>
      )}
    </div>
  );
}
