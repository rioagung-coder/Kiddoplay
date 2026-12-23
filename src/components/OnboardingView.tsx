import { useState, FormEvent } from 'react';
import { ArrowRight, Baby, Smile, SunMedium } from 'lucide-react';
import { AgeGroup } from '../types';
import { APP_IMAGES } from '../data/activities';

interface OnboardingViewProps {
  onComplete: (childName: string, ageGroup: AgeGroup) => void;
}

export function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [childName, setChildName] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('batita');
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = childName.trim();
    if (!cleaned) {
      setError('Yuk, tulis nama panggilan si kecil dulu ya.');
      return;
    }
    setError('');
    onComplete(cleaned, ageGroup);
  };

  return (
    <div className="min-h-screen md:min-h-[calc(100vh-3rem)] flex flex-col bg-[#FFFDF9] text-[#264653] px-5 pt-6 pb-8">
      {/* Brand mark */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#2A9D8F] flex items-center justify-center text-white shadow-sm shadow-[#2A9D8F]/25">
            <SunMedium className="w-5 h-5" strokeWidth={2.2} />
          </div>
          <span
            className="text-lg font-bold tracking-tight text-[#264653]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Kiddo Play
          </span>
        </div>
        <span className="text-xs font-medium text-[#526E79]">Bebas Layar · 1–5 Th</span>
      </div>

      {/* Hero Illustration */}
      <div className="relative rounded-3xl overflow-hidden bg-[#F7F3EB] border border-[#EAE2D3] aspect-[4/3] mb-6 shrink-0">
        {!imgFailed ? (
          <img
            src={APP_IMAGES.onboardingHero}
            alt="Balita ceria bermain kardus dan sendok kayu tanpa layar di ruang tamu hangat"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#E6F4F1] via-[#FFFDF9] to-[#FEF1E4] p-6 text-center">
            <Smile className="w-12 h-12 text-[#2A9D8F] mb-2" strokeWidth={1.8} />
            <p className="text-sm font-medium text-[#264653]">Momen main hangat di rumah</p>
          </div>
        )}
      </div>

      {/* Headline */}
      <div className="mb-6">
        <h1 className="text-[28px] leading-[1.15] font-bold tracking-tight text-[#264653] mb-2.5">
          Main Tanpa Layar, Tumbuh Lebih Ceria
        </h1>
        <p className="text-[14.5px] leading-relaxed text-[#526E79]">
          Ide aktivitas harian seru memakai benda sederhana di rumah, lengkap dengan ceklis
          tumbuh kembang untuk si kecil.
        </p>
      </div>

      {/* Onboarding Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 flex-1">
        <div>
          <label
            htmlFor="child-name-input"
            className="block text-sm font-semibold text-[#264653] mb-2"
          >
            Nama Panggilan Anak
          </label>
          <input
            id="child-name-input"
            type="text"
            value={childName}
            onChange={(e) => {
              setChildName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Misal: Kaka, Nara, atau Arka"
            maxLength={24}
            className="w-full h-12 px-4 rounded-2xl bg-white border border-[#DFD5C3] text-[15px] text-[#264653] placeholder:text-[#8FA2AA] focus:outline-none focus:border-[#2A9D8F] focus:ring-3 focus:ring-[#2A9D8F]/15 transition-all"
          />
          {error && <p className="mt-1.5 text-xs font-medium text-[#C85A32]">{error}</p>}
        </div>

        <div>
          <span className="block text-sm font-semibold text-[#264653] mb-2.5">
            Pilih Kelompok Usia
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAgeGroup('batita')}
              className={`min-h-[112px] p-4 rounded-2xl border text-left transition-all active:scale-[0.98] flex flex-col justify-between ${
                ageGroup === 'batita'
                  ? 'bg-[#E6F4F1] border-[#2A9D8F] shadow-sm shadow-[#2A9D8F]/15'
                  : 'bg-white border-[#EAE2D3] hover:border-[#CFC3AF]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  ageGroup === 'batita'
                    ? 'bg-[#2A9D8F] text-white'
                    : 'bg-[#F7F3EB] text-[#526E79]'
                }`}
              >
                <Baby className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#264653] leading-snug">Batita</div>
                <div className="text-xs text-[#526E79] mt-0.5 tabular-nums">1–3 Tahun</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAgeGroup('prasekolah')}
              className={`min-h-[112px] p-4 rounded-2xl border text-left transition-all active:scale-[0.98] flex flex-col justify-between ${
                ageGroup === 'prasekolah'
                  ? 'bg-[#FEF1E4] border-[#F4A261] shadow-sm shadow-[#F4A261]/20'
                  : 'bg-white border-[#EAE2D3] hover:border-[#CFC3AF]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  ageGroup === 'prasekolah'
                    ? 'bg-[#F4A261] text-white'
                    : 'bg-[#F7F3EB] text-[#526E79]'
                }`}
              >
                <Smile className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[15px] font-bold text-[#264653] leading-snug">
                  Pra-Sekolah
                </div>
                <div className="text-xs text-[#526E79] mt-0.5 tabular-nums">3–5 Tahun</div>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-auto pt-3">
          <button
            type="submit"
            className="w-full h-13 rounded-2xl bg-[#2A9D8F] hover:bg-[#218075] text-white text-[15px] font-bold flex items-center justify-center gap-2 shadow-md shadow-[#2A9D8F]/25 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Mulai Petualangan Main</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-center text-xs text-[#6B848E] mt-3">
            Tersimpan aman langsung di perangkat Anda. Tanpa daftar akun.
          </p>
        </div>
      </form>
    </div>
  );
}
