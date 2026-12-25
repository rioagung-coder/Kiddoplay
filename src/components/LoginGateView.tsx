import { useState, FormEvent } from 'react';
import {
  Clock3,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Package,
  Phone,
  ShoppingBag,
  SunMedium,
  X,
} from 'lucide-react';
import { ACTIVITIES, APP_IMAGES } from '../data/activities';
import {
  CHECKOUT_PLACEHOLDER_URL,
  formatWhatsappLocal,
  getCurriculumStyle,
  PRICE_TEXT,
} from '../utils/storage';

interface LoginGateViewProps {
  savedWhatsapp?: string;
  onLoginSuccess: (whatsappNumber: string, pin: string) => void;
}

export function LoginGateView({
  savedWhatsapp = '',
  onLoginSuccess,
}: LoginGateViewProps) {
  const [waNumber, setWaNumber] = useState(savedWhatsapp ? formatWhatsappLocal(savedWhatsapp) : '');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPurchaseInfo, setShowPurchaseInfo] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [heroFailed, setHeroFailed] = useState(false);
  const [sampleThumbFailed, setSampleThumbFailed] = useState(false);

  const sampleActivity = ACTIVITIES[0]; // Menyendok Kacang Hijau (Montessori)
  const sampleStyle = getCurriculumStyle(sampleActivity.curriculum);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digitsWa = waNumber.replace(/\D/g, '');
    const digitsPin = pin.replace(/\D/g, '');

    if (digitsWa.length < 10) {
      setError('Nomor WhatsApp minimal 10 digit angka ya (contoh: 0812xxxxxxxx).');
      return;
    }

    if (digitsPin.length !== 6) {
      setError('PIN Akses harus terdiri dari 6 digit angka.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: digitsWa,
          pin: digitsPin,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setError(
          data?.error || 'Nomor WhatsApp atau PIN Akses belum cocok. Periksa kembali ya.'
        );
        return;
      }

      onLoginSuccess(data.whatsapp || digitsWa, digitsPin);
    } catch {
      setError('Tidak dapat terhubung ke server verifikasi. Periksa koneksi internet Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen md:min-h-[calc(100vh-3rem)] flex flex-col bg-[#FFFDF9] text-[#264653] px-5 pt-6 pb-8">
      {/* Top Brand Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#2A9D8F] flex items-center justify-center text-white shadow-sm shadow-[#2A9D8F]/25">
            <SunMedium className="w-5 h-5" strokeWidth={2.3} />
          </div>
          <div>
            <div
              className="text-xl font-bold tracking-tight text-[#264653] leading-none"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Kiddo Play
            </div>
            <p className="text-[11px] font-medium text-[#526E79] mt-0.5">
              Akses Orang Tua Terverifikasi
            </p>
          </div>
        </div>
      </div>

      {/* Hero Artwork */}
      <div className="relative rounded-3xl overflow-hidden bg-[#F7F3EB] border border-[#EAE2D3] aspect-[16/9] mb-5 shrink-0">
        {!heroFailed ? (
          <img
            src={APP_IMAGES.onboardingHero}
            alt="Ilustrasi hangat anak bermain bersama di rumah tanpa layar"
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#E6F4F1] to-[#FEF1E4]">
            <SunMedium className="w-12 h-12 text-[#2A9D8F]" />
          </div>
        )}
      </div>

      {/* Title & Tagline */}
      <div className="mb-5">
        <h1 className="text-[26px] leading-[1.18] font-bold tracking-tight text-[#264653] mb-2">
          Masuk untuk Pembeli
        </h1>
        <p className="text-[13.5px] leading-relaxed text-[#526E79]">
          Digital Early Learning Hub — <strong className="text-[#264653]">Montessori, Reggio Emilia & EYFS</strong>
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-wa-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#264653] mb-1.5"
          >
            <Phone className="w-4 h-4 text-[#2A9D8F]" />
            <span>Nomor WhatsApp</span>
          </label>
          <input
            id="login-wa-input"
            type="tel"
            inputMode="numeric"
            value={waNumber}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^\d]/g, '').slice(0, 15);
              setWaNumber(cleaned);
              if (error) setError('');
            }}
            placeholder="0812xxxxxxxx"
            className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-[15px] text-[#264653] tabular-nums placeholder:text-[#8FA2AA] focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15 transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="login-pin-input"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#264653] mb-1.5"
          >
            <KeyRound className="w-4 h-4 text-[#F4A261]" />
            <span>PIN Akses (6 digit)</span>
          </label>
          <div className="relative">
            <input
              id="login-pin-input"
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/\D/g, '').slice(0, 6);
                setPin(cleaned);
                if (error) setError('');
              }}
              placeholder="••••••"
              maxLength={6}
              className="w-full h-12 pl-4 pr-12 rounded-2xl bg-white border border-[#DFD5C3] text-[16px] font-bold tracking-[0.25em] text-[#264653] tabular-nums placeholder:tracking-[0.2em] placeholder:text-[#A4B2B8] focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPin((s) => !s)}
              aria-label={showPin ? 'Sembunyikan PIN' : 'Lihat PIN'}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-[#6B848E] hover:bg-[#F7F3EB] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11.5px] text-[#6B848E] mt-1.5">
            Masukkan PIN Akses 6 digit Anda untuk membuka akses Kiddo Play.
          </p>
        </div>

        {error && (
          <div className="rounded-xl bg-[#FDECE6] border border-[#F2C6B8] px-3.5 py-2.5 text-xs font-medium text-[#B84C27]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-13 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] disabled:opacity-70 text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#2A9D8F]/25 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk & Buka Akses'}</span>
        </button>
      </form>

      {/* Secondary Links */}
      <div className="mt-5 pt-4 border-t border-[#EAE2D3] space-y-3 text-center">
        <button
          type="button"
          onClick={() => setShowPurchaseInfo((prev) => !prev)}
          className="text-xs font-semibold text-[#B25E21] hover:underline cursor-pointer leading-relaxed"
        >
          Belum punya PIN Akses? Beli Akses Selamanya ({PRICE_TEXT})
        </button>

        {showPurchaseInfo && (
          <div className="text-left rounded-2xl bg-[#FEF1E4] border border-[#F2CFA8] p-4 space-y-2.5 animate-pop-in">
            <p className="text-xs leading-relaxed text-[#5E4124]">
              Dapatkan akses seumur hidup sekali bayar <strong>{PRICE_TEXT}</strong>. Setelah
              pembayaran berhasil, PIN Akses 6 digit dikirimkan ke WhatsApp Anda.
            </p>
            <div className="space-y-2 text-xs">
              <a
                href={CHECKOUT_PLACEHOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-2 bg-white hover:bg-[#FFFDF9] rounded-xl p-3 border border-[#F3DCBF] hover:border-[#C87A2B] transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <ShoppingBag className="w-4 h-4 text-[#C87A2B] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#264653] group-hover:text-[#B25E21] transition-colors">
                      Checkout Sekarang
                    </div>
                    <div className="text-[#1E756B] underline decoration-[#1E756B]/40 break-all mt-0.5">
                      {CHECKOUT_PLACEHOLDER_URL}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#C87A2B] shrink-0 mt-0.5" />
              </a>
            </div>
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => setShowSampleModal(true)}
            className="w-full h-11 rounded-2xl bg-[#F7F3EB] hover:bg-[#EFE8DB] text-[#264653] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#2A9D8F]" />
            <span>Intip Contoh 1 Aktivitas</span>
          </button>
        </div>
      </div>

      {/* Sample Locked Activity Preview Modal */}
      {showSampleModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/50 backdrop-blur-[2px]"
          onClick={() => setShowSampleModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-activity-title"
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-3" />

            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="text-xs font-semibold text-[#2A9D8F]">Sampel Aktivitas</p>
                <h2 id="sample-activity-title" className="text-xl font-bold text-[#264653]">
                  Contoh Kartu Kiddo Play
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSampleModal(false)}
                aria-label="Tutup"
                className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#526E79] hover:bg-[#F7F3EB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <article className="rounded-3xl border border-[#EAE2D3] bg-white overflow-hidden">
              {!sampleThumbFailed && (
                <div className="aspect-[16/9] w-full bg-[#F7F3EB] border-b border-[#EAE2D3] overflow-hidden">
                  <img
                    src={APP_IMAGES.sensoryThumb}
                    alt={sampleActivity.title}
                    referrerPolicy="no-referrer"
                    onError={() => setSampleThumbFailed(true)}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${sampleStyle.bg} ${sampleStyle.text} ${sampleStyle.border}`}
                  >
                    {sampleActivity.curriculum}
                  </span>
                  <span className="text-xs font-medium text-[#526E79]">
                    {sampleActivity.curriculumFocus}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#6B848E]">
                  <span>{sampleActivity.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock3 className="w-3.5 h-3.5" />
                    {sampleActivity.duration} menit
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Batita (1–3 th)</span>
                </div>

                <h3 className="text-lg font-bold text-[#264653]">{sampleActivity.title}</h3>

                <div className="flex items-start gap-2 text-xs text-[#45606A]">
                  <Package className="w-4 h-4 text-[#F4A261] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#264653]">Bahan: </strong>
                    {sampleActivity.materials.join(', ')}
                  </div>
                </div>

                <div className="relative pt-3 border-t border-[#EAE2D3]">
                  <div className="blur-[3px] select-none pointer-events-none space-y-1.5 text-xs text-[#3E5863]">
                    <p>1. {sampleActivity.steps[0]}</p>
                    <p>2. {sampleActivity.steps[1]}</p>
                    <p>3. {sampleActivity.steps[2]}</p>
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFFDF9]/50 rounded-xl text-center px-4">
                    <Lock className="w-5 h-5 text-[#C87A2B] mb-1" />
                    <span className="text-xs font-bold text-[#264653]">
                      Langkah lengkap & 24+ aktivitas terkunci
                    </span>
                  </div>
                </div>
              </div>
            </article>

            <button
              type="button"
              onClick={() => {
                setShowSampleModal(false);
                setShowPurchaseInfo(true);
              }}
              className="mt-4 w-full h-12 rounded-2xl bg-[#F4A261] hover:bg-[#E7914D] text-[#264653] text-sm font-bold cursor-pointer"
            >
              Beli Akses Selamanya ({PRICE_TEXT})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
