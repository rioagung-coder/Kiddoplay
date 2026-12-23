import { useState, FormEvent } from 'react';
import { Check, Crown, ExternalLink, KeyRound, X } from 'lucide-react';
import { APP_IMAGES } from '../data/activities';
import { CHECKOUT_PLACEHOLDER_URL, DEMO_ACCESS_CODE, PRICE_TEXT } from '../utils/storage';

interface PaywallSheetProps {
  reasonText?: string;
  onUnlockSuccess: () => void;
  onClose: () => void;
}

export function PaywallSheet({ reasonText, onUnlockSuccess, onClose }: PaywallSheetProps) {
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [showCheckoutNote, setShowCheckoutNote] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  const handleApplyCode = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() === DEMO_ACCESS_CODE) {
      setCodeError('');
      onUnlockSuccess();
      onClose();
    } else {
      setCodeError('Kode belum cocok. Coba gunakan kode demo: KIDDOPLAY2026');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-sheet-title"
    >
      <div
        className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#FFFDF9] rounded-t-3xl p-5 pb-8 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-3" />

        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-semibold text-[#C87A2B] mb-1">Akses Sekali Bayar</p>
            <h2 id="paywall-sheet-title" className="text-[22px] leading-tight font-bold text-[#264653]">
              Buka Kiddo Play Selamanya
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#526E79] hover:bg-[#F7F3EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reasonText && (
          <p className="text-sm text-[#526E79] mb-4">{reasonText}</p>
        )}

        <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-[#F7F3EB] border border-[#EAE2D3] mb-4">
          {!bannerFailed ? (
            <img
              src={APP_IMAGES.premiumBanner}
              alt="Perlengkapan bermain anak sederhana di rumah seperti kardus, sendok kayu, penjepit jemuran, dan kacang hijau"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FEF1E4] to-[#E6F4F1]">
              <Crown className="w-10 h-10 text-[#F4A261]" />
            </div>
          )}
        </div>

        <ul className="space-y-2.5 mb-5 text-sm text-[#264653]">
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
            </span>
            <span>Buka seluruh misi Hari ke-4 sampai seterusnya tanpa batas</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
            </span>
            <span>Akses filter situasi khusus: Di Dalam Mobil & Saat Hujan</span>
          </li>
          <li className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
            </span>
            <span>Bayar sekali {PRICE_TEXT} · Montessori, Reggio Emilia & EYFS</span>
          </li>
        </ul>

        <div className="bg-[#FEF1E4] border border-[#F3D7BC] rounded-2xl p-3.5 flex items-center justify-between mb-4">
          <div>
            <div className="text-xs text-[#7F5432] font-medium">Harga Jual Putus</div>
            <div className="text-2xl font-bold text-[#264653] tabular-nums">{PRICE_TEXT}</div>
          </div>
          <button
            type="button"
            onClick={() => setShowCheckoutNote(true)}
            className="h-11 px-5 rounded-xl bg-[#F4A261] hover:bg-[#E7914D] text-[#264653] text-sm font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Beli Sekarang</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>

        {showCheckoutNote && (
          <div className="mb-4 p-3 rounded-xl bg-[#FCF5DE] border border-[#E9D796] text-xs leading-relaxed text-[#5E4A16]">
            Tautan checkout eksternal (Lynk.id / Mayar):{' '}
            <span className="font-semibold break-all">{CHECKOUT_PLACEHOLDER_URL}</span>. Untuk
            mencoba sekarang secara langsung, masukkan kode demo{' '}
            <span className="font-bold">KIDDOPLAY2026</span> di bawah ini.
          </div>
        )}

        <form onSubmit={handleApplyCode} className="pt-3 border-t border-[#EAE2D3]">
          <label
            htmlFor="sheet-access-code"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#264653] mb-2"
          >
            <KeyRound className="w-4 h-4 text-[#2A9D8F]" />
            <span>Punya Kode Akses?</span>
          </label>
          <div className="flex gap-2">
            <input
              id="sheet-access-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (codeError) setCodeError('');
              }}
              placeholder="Contoh: KIDDOPLAY2026"
              className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-white border border-[#DFD5C3] text-sm text-[#264653] uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal placeholder:text-[#8FA2AA] focus:outline-none focus:border-[#2A9D8F]"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              Aktifkan
            </button>
          </div>
          {codeError && <p className="mt-1.5 text-xs font-medium text-[#C85A32]">{codeError}</p>}
        </form>
      </div>
    </div>
  );
}
