import { useState, FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, LogOut, X } from 'lucide-react';
interface ChangePinModalProps {
  whatsappNumber: string;
  currentPin: string;
  onSaveNewPin: (newPin: string) => void;
  onClose: () => void;
}

export function ChangePinModal({
  whatsappNumber,
  currentPin,
  onSaveNewPin,
  onClose,
}: ChangePinModalProps) {
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPins, setShowPins] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const oldDigits = oldPin.replace(/\D/g, '');
    const newDigits = newPin.replace(/\D/g, '');
    const confirmDigits = confirmPin.replace(/\D/g, '');

    if (oldDigits.length !== 6) {
      setError('PIN lama harus terdiri dari tepat 6 digit angka.');
      return;
    }

    if (currentPin && oldDigits !== currentPin) {
      setError('PIN lama belum cocok. Periksa kembali ya.');
      return;
    }

    if (newDigits.length !== 6) {
      setError('PIN baru harus terdiri dari tepat 6 digit angka.');
      return;
    }

    if (newDigits !== confirmDigits) {
      setError('Konfirmasi PIN baru belum sama.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: whatsappNumber,
          oldPin: oldDigits,
          newPin: newDigits,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setError(data?.error || 'Gagal menyimpan PIN baru ke server.');
        return;
      }

      onSaveNewPin(newDigits);
      onClose();
    } catch {
      setError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-pin-title"
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-4" />
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#2A9D8F]">Keamanan Orang Tua</p>
              <h2 id="change-pin-title" className="text-lg font-bold text-[#264653]">
                Ubah PIN Akses
              </h2>
            </div>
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="old-pin-input" className="block text-xs font-semibold text-[#264653] mb-1">
              PIN Lama (6 digit)
            </label>
            <input
              id="old-pin-input"
              type={showPins ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={6}
              value={oldPin}
              onChange={(e) => {
                setOldPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="••••••"
              className="w-full h-11 px-4 rounded-xl bg-white border border-[#DFD5C3] text-base font-bold tracking-[0.2em] text-[#264653] tabular-nums focus:outline-none focus:border-[#2A9D8F]"
            />
          </div>

          <div>
            <label htmlFor="new-pin-input" className="block text-xs font-semibold text-[#264653] mb-1">
              PIN Baru (6 digit)
            </label>
            <input
              id="new-pin-input"
              type={showPins ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => {
                setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="••••••"
              className="w-full h-11 px-4 rounded-xl bg-white border border-[#DFD5C3] text-base font-bold tracking-[0.2em] text-[#264653] tabular-nums focus:outline-none focus:border-[#2A9D8F]"
            />
          </div>

          <div>
            <label htmlFor="confirm-pin-input" className="block text-xs font-semibold text-[#264653] mb-1">
              Ulangi PIN Baru
            </label>
            <input
              id="confirm-pin-input"
              type={showPins ? 'text' : 'password'}
              inputMode="numeric"
              maxLength={6}
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              placeholder="••••••"
              className="w-full h-11 px-4 rounded-xl bg-white border border-[#DFD5C3] text-base font-bold tracking-[0.2em] text-[#264653] tabular-nums focus:outline-none focus:border-[#2A9D8F]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowPins((s) => !s)}
            className="text-xs font-semibold text-[#526E79] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPins ? 'Sembunyikan angka PIN' : 'Tampilkan angka PIN'}</span>
          </button>

          {error && (
            <p className="text-xs font-medium text-[#B84C27] bg-[#FDECE6] border border-[#F2C6B8] rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-2xl bg-[#F7F3EB] text-[#264653] text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] disabled:opacity-70 text-white text-sm font-bold shadow-sm shadow-[#2A9D8F]/20 cursor-pointer"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan PIN Baru'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmLogoutModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmLogoutModal({ onConfirm, onClose }: ConfirmLogoutModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-4" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FDECE6] text-[#C85A32] flex items-center justify-center shrink-0">
            <LogOut className="w-5 h-5" />
          </div>
          <h2 id="logout-modal-title" className="text-xl font-bold text-[#264653]">
            Keluar dari Kiddo Play?
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-[#526E79] mb-5">
          Anda akan kembali ke layar masuk Nomor WhatsApp & PIN Akses. Progres aktivitas dan
          ceklis milestone anak tetap tersimpan aman di perangkat ini.
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-12 rounded-2xl bg-[#F7F3EB] text-[#264653] text-sm font-semibold cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 h-12 rounded-2xl bg-[#D96B43] hover:bg-[#C35A34] text-white text-sm font-bold cursor-pointer"
          >
            Ya, Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
