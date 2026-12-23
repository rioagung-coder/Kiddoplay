import { useEffect, useState } from 'react';
import { Package, RefreshCw, Square, Volume2 } from 'lucide-react';
import { STORY_PROMPTS } from '../../data/arenaData';
import { playAudio, stopSpeech, VoicePersona } from '../../utils/speech';

const VOICE_OPTIONS: Array<{ id: VoicePersona; label: string; desc: string; pitch: number }> = [
  { id: 'Kore', label: 'Bunda', desc: 'Hangat & lembut', pitch: 1.04 },
  { id: 'Zephyr', label: 'Kakak', desc: 'Ceria & ekspresif', pitch: 1.12 },
  { id: 'Puck', label: 'Ayah', desc: 'Ramah & santai', pitch: 0.94 },
];

export function StoryPrompts() {
  const [index, setIndex] = useState(0);
  const [voice, setVoice] = useState<VoicePersona>('Kore');
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const prompt = STORY_PROMPTS[index];
  const selectedVoice = VOICE_OPTIONS.find((v) => v.id === voice) ?? VOICE_OPTIONS[0];

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleToggleNarrate = () => {
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      setErrorMsg(null);
      return;
    }

    setErrorMsg(null);
    setIsPlaying(true);
    playAudio(prompt.audioSrc, `${prompt.title}. ${prompt.narration}`, {
      lang: 'id-ID',
      rate: 0.95,
      pitch: selectedVoice.pitch,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: (msg) => {
        setErrorMsg(msg);
        setIsPlaying(false);
      },
    });
  };

  const handleNextPrompt = () => {
    stopSpeech();
    setIsPlaying(false);
    setErrorMsg(null);
    setIndex((prev) => (prev + 1) % STORY_PROMPTS.length);
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="text-[11px] font-bold text-[#B25E21]">Reggio Emilia · Roleplay</span>
        <h2 className="text-xl font-bold text-[#264653] leading-tight">
          Story & Roleplay Prompts
        </h2>
      </div>

      {/* Main Story Card */}
      <article className="rounded-3xl bg-white border border-[#EAE2D3] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#526E79]">
          <span className="font-semibold text-[#B25E21]">{prompt.theme}</span>
          <span className="tabular-nums">
            Skenario {index + 1} / {STORY_PROMPTS.length}
          </span>
        </div>

        <h3 className="text-[22px] leading-snug font-bold text-[#264653]">{prompt.title}</h3>

        <p className="text-[15px] leading-relaxed text-[#35515C] bg-[#FEF1E4]/65 border border-[#F3DBC2] rounded-2xl p-4">
          “{prompt.narration}”
        </p>

        {/* Storyteller tone selector (used by fallback speech tone) */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[#526E79]">Nuansa suara pendongeng</div>
          <div className="grid grid-cols-3 gap-2">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsPlaying(false);
                    setVoice(opt.id);
                  }}
                  className={`rounded-2xl px-2 py-2 border text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E6F4F1] border-[#2A9D8F] text-[#1E756B]'
                      : 'bg-[#FFFDF9] border-[#EAE2D3] text-[#45606A]'
                  }`}
                >
                  <div className="text-xs font-bold leading-tight">{opt.label}</div>
                  <div className="text-[10px] text-[#6B848E] leading-tight mt-0.5">{opt.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-sm text-[#45606A]">
          <Package className="w-4 h-4 text-[#F4A261] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#264653]">Properti di rumah: </span>
            {prompt.props.join(', ')}
          </div>
        </div>

        <div className="rounded-2xl bg-[#E6F4F1] border border-[#C2E3DC] p-3.5 text-xs leading-relaxed text-[#275A54]">
          <strong className="text-[#1E756B]">Ajak main nyata: </strong>
          {prompt.physicalMission}
        </div>

        {errorMsg && (
          <p className="text-xs font-medium text-[#B84C27] bg-[#FDECE6] border border-[#F2C6B8] rounded-xl px-3 py-2">
            {errorMsg}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleToggleNarrate}
            className={`h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
              isPlaying
                ? 'bg-[#D96B43] text-white'
                : 'bg-[#2A9D8F] hover:bg-[#218075] text-white shadow-sm shadow-[#2A9D8F]/20'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Suara</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                <span>Bacakan</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleNextPrompt}
            className="h-12 rounded-2xl bg-[#F7F3EB] hover:bg-[#EDE5D7] text-[#264653] text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Cerita Lain</span>
          </button>
        </div>
      </article>

      <p className="text-xs text-center text-[#6B848E] px-2">
        Memutar file audio lokal jika tersedia, atau otomatis membacakan narasi dengan suara
        perangkat tanpa kuota API.
      </p>
    </div>
  );
}
