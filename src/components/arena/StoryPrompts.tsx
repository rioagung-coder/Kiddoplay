import { useEffect, useState } from 'react';
import { Loader2, Package, RefreshCw, Square, Volume2 } from 'lucide-react';
import { STORY_PROMPTS } from '../../data/arenaData';
import { playAudio, queuePrefetchAiVoices, stopSpeech, VoicePersona } from '../../utils/speech';

interface StoryVoiceOption {
  id: VoicePersona;
  slug: 'bunda' | 'kakak' | 'ayah';
  label: string;
  desc: string;
  rate: number;
  pitch: number;
  style: string;
}

const VOICE_OPTIONS: StoryVoiceOption[] = [
  {
    id: 'Kore',
    slug: 'bunda',
    label: 'Bunda',
    desc: 'Hangat & lembut',
    rate: 0.94,
    pitch: 1.04,
    style:
      'Warm, affectionate, gentle Indonesian mother with a soothing adult female voice reading a pretend-play story directly to her toddler. Smiling tone, cozy pacing, lively gentle rises on exclamations, natural human warmth, never flat or robotic.',
  },
  {
    id: 'Zephyr',
    slug: 'kakak',
    label: 'Kakak',
    desc: 'Ceria & ekspresif',
    rate: 1.02,
    pitch: 1.2,
    style:
      'Cheerful, bright, playful young Indonesian older sibling (energetic teen voice) inviting a little sibling to play pretend. Upbeat youthful cadence, joyful smiling expressions, animated wonder, clearly younger than a parent, never robotic.',
  },
  {
    id: 'Charon',
    slug: 'ayah',
    label: 'Ayah',
    desc: 'Ramah & santai',
    rate: 0.91,
    pitch: 0.82,
    style:
      'Warm, calm, friendly Indonesian father with a natural deep adult male baritone voice reading a fun pretend-play story to his young child. Relaxed, reassuring, playful paternal tone, unmistakably deep male voice, never female, never flat or robotic.',
  },
];

function getPersonaAudioSrc(baseAudioSrc: string, slug: StoryVoiceOption['slug']): string {
  const trimmed = (baseAudioSrc || '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/\.mp3$/i, `-${slug}.mp3`);
}

export function StoryPrompts() {
  const [index, setIndex] = useState(0);
  const [voice, setVoice] = useState<VoicePersona>('Kore');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const prompt = STORY_PROMPTS[index];
  const selectedVoice = VOICE_OPTIONS.find((v) => v.id === voice) ?? VOICE_OPTIONS[0];

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const startNarration = (
    voiceOpt: StoryVoiceOption,
    targetPrompt = prompt
  ) => {
    setErrorMsg(null);
    setIsPlaying(true);
    setIsLoading(false);

    const personaAudioFile = getPersonaAudioSrc(targetPrompt.audioSrc, voiceOpt.slug);
    const storyText = `${targetPrompt.title}! ${targetPrompt.expressiveNarration || targetPrompt.narration}`;

    playAudio(personaAudioFile, storyText, {
      lang: 'id-ID',
      voice: voiceOpt.id,
      style: voiceOpt.style,
      quality: 'expressive',
      rate: voiceOpt.rate,
      pitch: voiceOpt.pitch,
      onLoading: () => setIsLoading(true),
      onStart: () => {
        setIsLoading(false);
        setIsPlaying(true);
      },
      onEnd: () => {
        setIsLoading(false);
        setIsPlaying(false);
      },
      onError: (msg) => {
        setErrorMsg(msg);
        setIsLoading(false);
        setIsPlaying(false);
      },
    });
  };

  // Auto-read the story as soon as Story & Roleplay Prompts opens or switches story,
  // and sequentially pre-warm the next story in the active character's voice.
  useEffect(() => {
    startNarration(selectedVoice, prompt);
    const nextPrompt = STORY_PROMPTS[(index + 1) % STORY_PROMPTS.length];
    if (nextPrompt) {
      queuePrefetchAiVoices([
        {
          text: `${nextPrompt.title}! ${nextPrompt.expressiveNarration || nextPrompt.narration}`,
          options: {
            lang: 'id-ID',
            voice: selectedVoice.id,
            style: selectedVoice.style,
            quality: 'expressive',
          },
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const handleToggleNarrate = () => {
    if (isPlaying || isLoading) {
      stopSpeech();
      setIsPlaying(false);
      setIsLoading(false);
      setErrorMsg(null);
      return;
    }

    startNarration(selectedVoice);
  };

  const handleSelectVoice = (opt: StoryVoiceOption) => {
    stopSpeech();
    setIsPlaying(false);
    setIsLoading(false);
    setErrorMsg(null);
    setVoice(opt.id);
    startNarration(opt, prompt);
  };

  const handleNextPrompt = () => {
    stopSpeech();
    setIsPlaying(false);
    setIsLoading(false);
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

        {/* Storyteller character selector */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[#526E79]">Pilih suara pendongeng</div>
          <div className="grid grid-cols-3 gap-2">
            {VOICE_OPTIONS.map((opt) => {
              const active = voice === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectVoice(opt)}
                  className={`rounded-2xl px-2 py-2.5 border text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E6F4F1] border-[#2A9D8F] text-[#1E756B] shadow-xs'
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
              isPlaying || isLoading
                ? 'bg-[#D96B43] text-white'
                : 'bg-[#2A9D8F] hover:bg-[#218075] text-white shadow-sm shadow-[#2A9D8F]/20'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Suara {selectedVoice.label}...</span>
              </>
            ) : isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Suara</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                <span>Bacakan ({selectedVoice.label})</span>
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
        Suara narasi otomatis menyesuaikan karakter pendongeng ({selectedVoice.label}) yang dipilih.
      </p>
    </div>
  );
}
