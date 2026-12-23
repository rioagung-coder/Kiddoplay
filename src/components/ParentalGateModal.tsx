import { useMemo, useState, FormEvent } from 'react';
import { Calculator, KeyRound, ShieldCheck, X } from 'lucide-react';
import { DEMO_PINS } from '../utils/storage';

interface ParentalGateModalProps {
  title: string;
  description: string;
  userPin?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function ParentalGateModal({
  title,
  description,
  userPin = '',
  onSuccess,
  onClose,
}: ParentalGateModalProps) {
  const [mode, setMode] = useState<'pin' | 'math'>(userPin ? 'pin' : 'math');

  const challenge = useMemo(() => {
    const a = Math.floor(Math.random() * 7) + 6; // 6..12
    const b = Math.floor(Math.random() * 6) + 3; // 3..8
    return { a, b, answer: a + b };
  }, []);

  const [mathInput, setMathInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'pin') {
      const digits = pinInput.replace(/\D/g, '');
      const isMatch = userPin ? digits === userPin : DEMO_PINS.includes(digits);
      if (isMatch && digits.length === 6) {
        setError('');
        onSuccess();
      } else {
        setError('PIN Akses belum cocok. Coba lagi atau beralih ke soal matematika.');
      }
      return;
    }

    const numeric = Number(mathInput.trim());
    if (numeric === challenge.answer) {
      setError('');
      onSuccess();
    } else {
      setError('Jawaban belum tepat. Silakan hitung ulang ya, Ayah/Bunda.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="parental-gate-title"
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-4" />
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E6F4F1] text-[#2A9D8F] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#2A9D8F]">Gerbang Orang Tua</p>
              <h2 id="parental-gate-title" className="text-lg font-bold text-[#264653]">
                {title}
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

        <p className="text-sm text-[#526E79] leading-relaxed mb-4">{description}</p>

        {/* Verification method switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2ECE0] rounded-xl mb-4">
          <button
            type="button"
            onClick={() => {
              setMode('pin');
              setError('');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'pin' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#526E79]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>PIN Akses</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('math');
              setError('');
            }}
            className={`min-h-[38px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mode === 'math' ? 'bg-white text-[#264653] shadow-xs' : 'text-[#526E79]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Soal Matematika</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'pin' ? (
            <div>
              <label
                htmlFor="gate-pin-input"
                className="block text-xs font-semibold text-[#526E79] text-center mb-2"
              >
                Masukkan PIN Akses 6 digit orang tua
              </label>
              <input
                id="gate-pin-input"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (error) setError('');
                }}
                placeholder="••••••"
                autoFocus
                className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-lg font-bold tracking-[0.28em] text-[#264653] text-center tabular-nums focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15"
              />
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[#F7F3EB] border border-[#EAE2D3] p-4 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#526E79]">Berapa hasil dari:</span>
                <span className="text-2xl font-bold text-[#264653] tabular-nums">
                  {challenge.a} + {challenge.b} = ?
                </span>
              </div>

              <input
                type="number"
                inputMode="numeric"
                value={mathInput}
                onChange={(e) => {
                  setMathInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ketik jawaban angka"
                autoFocus
                className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-base font-bold text-[#264653] text-center tabular-nums focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15"
              />
            </>
          )}

          {error && (
            <p className="text-xs font-medium text-[#C85A32] text-center">{error}</p>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-2xl bg-[#F7F3EB] text-[#264653] text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 h-12 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-sm font-bold shadow-sm shadow-[#2A9D8F]/20 cursor-pointer"
            >
              Verifikasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
