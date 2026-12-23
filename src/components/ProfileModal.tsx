import { useState, FormEvent } from 'react';
import { Baby, Smile, X } from 'lucide-react';
import { AgeGroup, UserProfile } from '../types';

interface ProfileModalProps {
  profile: UserProfile;
  onSave: (childName: string, ageGroup: AgeGroup) => void;
  onClose: () => void;
}

export function ProfileModal({ profile, onSave, onClose }: ProfileModalProps) {
  const [name, setName] = useState(profile.childName);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(profile.ageGroup);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError('Nama panggilan anak tidak boleh kosong.');
      return;
    }
    onSave(cleaned, ageGroup);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-4" />
        <div className="flex items-center justify-between mb-4">
          <h2 id="profile-modal-title" className="text-xl font-bold text-[#264653]">
            Ubah Profil Anak
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#526E79] hover:bg-[#F7F3EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-child-name"
              className="block text-sm font-semibold text-[#264653] mb-1.5"
            >
              Nama Panggilan
            </label>
            <input
              id="edit-child-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              maxLength={24}
              className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-[15px] text-[#264653] focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15"
            />
            {error && <p className="mt-1 text-xs font-medium text-[#C85A32]">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#264653] mb-2">
              Kelompok Usia
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAgeGroup('batita')}
                className={`min-h-[64px] px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                  ageGroup === 'batita'
                    ? 'bg-[#E6F4F1] border-[#2A9D8F]'
                    : 'bg-white border-[#EAE2D3]'
                }`}
              >
                <Baby
                  className={`w-5 h-5 shrink-0 ${
                    ageGroup === 'batita' ? 'text-[#2A9D8F]' : 'text-[#6B848E]'
                  }`}
                />
                <div>
                  <div className="text-sm font-bold text-[#264653]">Batita</div>
                  <div className="text-xs text-[#526E79]">1–3 Tahun</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAgeGroup('prasekolah')}
                className={`min-h-[64px] px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                  ageGroup === 'prasekolah'
                    ? 'bg-[#FEF1E4] border-[#F4A261]'
                    : 'bg-white border-[#EAE2D3]'
                }`}
              >
                <Smile
                  className={`w-5 h-5 shrink-0 ${
                    ageGroup === 'prasekolah' ? 'text-[#D97A32]' : 'text-[#6B848E]'
                  }`}
                />
                <div>
                  <div className="text-sm font-bold text-[#264653]">Pra-Sekolah</div>
                  <div className="text-xs text-[#526E79]">3–5 Tahun</div>
                </div>
              </button>
            </div>
            <p className="text-xs text-[#6B848E] mt-2">
              Daftar aktivitas harian dan ceklis milestone otomatis menyesuaikan kelompok usia.
            </p>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-2xl bg-[#F7F3EB] text-[#264653] text-sm font-semibold hover:bg-[#EDE5D7] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 h-12 rounded-2xl bg-[#2A9D8F] text-white text-sm font-bold hover:bg-[#218075] shadow-sm shadow-[#2A9D8F]/20 cursor-pointer"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmResetModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmResetModal({ onConfirm, onClose }: ConfirmResetModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] rounded-t-3xl p-5 pb-7 shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full mx-auto mb-4" />
        <h2 className="text-xl font-bold text-[#264653] mb-2">Mulai Ulang Semua Data?</h2>
        <p className="text-sm leading-relaxed text-[#526E79] mb-5">
          Nama anak, riwayat main bebas layar, dan ceklis milestone di perangkat ini akan
          dihapus supaya Anda bisa mulai dari awal.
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
            className="flex-1 h-12 rounded-2xl bg-[#D96B43] text-white text-sm font-bold hover:bg-[#C35A34] cursor-pointer"
          >
            Ya, Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
