import {
  FormEvent,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  MessageCircleHeart,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  ShieldCheck,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { AgeGroup, ChatMessage, UserProfile } from '../types';
import {
  clearChatHistory,
  getAgeLabel,
  loadChatHistory,
  saveChatHistory,
} from '../utils/storage';
import { stopSpeech } from '../utils/speech';

interface ChildDevChatDrawerProps {
  profile: UserProfile;
  completedActivitiesCount: number;
  checkedMilestonesCount: number;
  weeklyMinutes: number;
  streakDays: number;
  resetCounter: number;
}

const QUICK_PROMPTS_BY_AGE: Record<AgeGroup, string[]> = {
  batita: [
    'Bagaimana cara menstimulasi anak agar makin aktif bicara di rumah?',
    'Apa langkah tenang saat si kecil tiba-tiba tantrum?',
    'Ide permainan motorik halus pakai barang sehari-hari di rumah?',
    'Perkembangan apa saja yang penting dipantau di usia 1–3 tahun?',
  ],
  prasekolah: [
    'Bagaimana cara melatih fokus & kemandirian anak sebelum masuk TK?',
    'Cara melatih anak agar makin percaya diri bercerita dan bersosialisasi?',
    'Tips mengurangi ketergantungan layar tanpa bikin anak marah?',
    'Ide stimulasi logika & emosi untuk anak usia 3–5 tahun di rumah?',
  ],
};

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1D3944]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#3A5A67]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderFormattedReply(text: string): ReactNode {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const Tag = isOrdered ? 'ol' : 'ul';
    blocks.push(
      <Tag
        key={`${keyPrefix}-list`}
        className={`space-y-1.5 pl-4 my-1.5 ${
          isOrdered ? 'list-decimal' : 'list-disc'
        } marker:text-[#2A9D8F]`}
      >
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineFormatting(item.content)}
          </li>
        ))}
      </Tag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (/^[-*_]{3,}$/.test(line)) {
      flushList(`hr-${idx}`);
      blocks.push(<hr key={`hr-${idx}`} className="my-2.5 border-[#EAE2D3]" />);
      return;
    }

    const bulletMatch = line.match(/^[-•*]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(`switch-ul-${idx}`);
      }
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(`switch-ol-${idx}`);
      }
      listItems.push({ ordered: true, content: orderedMatch[1] });
      return;
    }

    flushList(`para-${idx}`);
    const cleanedHeading = line.replace(/^#{1,3}\s+/, '');
    const isHeading = /^#{1,3}\s+/.test(line);
    blocks.push(
      <p
        key={`p-${idx}`}
        className={`leading-relaxed ${
          isHeading ? 'font-bold text-[#264653] mt-2 first:mt-0' : 'mt-1.5 first:mt-0'
        }`}
      >
        {renderInlineFormatting(cleanedHeading)}
      </p>
    );
  });

  flushList('end');
  return blocks;
}

export function ChildDevChatDrawer({
  profile,
  completedActivitiesCount,
  checkedMilestonesCount,
  weeklyMinutes,
  streakDays,
  resetCounter,
}: ChildDevChatDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevResetRef = useRef(resetCounter);

  const quickPrompts = useMemo(
    () => QUICK_PROMPTS_BY_AGE[profile.ageGroup] ?? QUICK_PROMPTS_BY_AGE.batita,
    [profile.ageGroup]
  );

  // Sync reset signal from App when user resets app data
  useEffect(() => {
    if (prevResetRef.current !== resetCounter) {
      prevResetRef.current = resetCounter;
      abortRef.current?.abort();
      setIsStreaming(false);
      setMessages([]);
      setErrorText(null);
      setLastFailedPrompt(null);
      clearChatHistory();
    }
  }, [resetCounter]);

  // Persist completed chat messages
  useEffect(() => {
    if (!isStreaming) {
      saveChatHistory(messages);
    }
  }, [messages, isStreaming]);

  // Scroll to bottom when messages change, or stay at top on welcome screen
  useEffect(() => {
    if (!isOpen) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = messages.length > 0 ? el.scrollHeight : 0;
    }
  }, [messages, isOpen, isStreaming, errorText]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Abort active request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Auto-resize textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
  }, [input, isOpen]);

  const handleOpen = () => {
    stopSpeech();
    setIsOpen(true);
    window.setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 180);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleStopStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleClearChat = () => {
    if (isStreaming) return;
    setMessages([]);
    setErrorText(null);
    setLastFailedPrompt(null);
    clearChatHistory();
  };

  const sendMessage = async (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || isStreaming) return;

    setErrorText(null);
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: createMessageId(),
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    const assistantId = createMessageId();
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: 'model',
      text: '',
      createdAt: new Date().toISOString(),
    };

    const conversationPayload = [...messages, userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversationPayload,
          stream: true,
          context: {
            childName: profile.childName,
            ageGroup: profile.ageGroup,
            completedActivitiesCount,
            checkedMilestonesCount,
            weeklyMinutes,
            streakDays,
          },
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let serverError = 'Maaf, Asisten AI belum bisa menjawab saat ini. Silakan coba lagi.';
        if (contentType.includes('application/json')) {
          const data = await response.json().catch(() => null);
          if (data && typeof data.error === 'string' && data.error.trim()) {
            serverError = data.error;
          }
        }
        throw new Error(serverError);
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const eventBlock of events) {
            const dataLines = eventBlock
              .split('\n')
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).trim());

            if (dataLines.length === 0) continue;
            const rawJson = dataLines.join('\n');
            if (!rawJson) continue;

            let parsed: { delta?: string; done?: boolean; error?: string } | null = null;
            try {
              parsed = JSON.parse(rawJson);
            } catch {
              continue;
            }

            if (parsed?.error) {
              throw new Error(parsed.error);
            }

            if (typeof parsed?.delta === 'string' && parsed.delta.length > 0) {
              fullText += parsed.delta;
              const nextText = fullText;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, text: nextText } : m))
              );
            }
          }
        }

        if (!fullText.trim()) {
          throw new Error('Asisten AI belum menghasilkan jawaban. Silakan coba lagi.');
        }
      } else {
        const data = await response.json();
        const reply = typeof data?.reply === 'string' ? data.reply.trim() : '';
        if (!reply) {
          throw new Error('Asisten AI belum menghasilkan jawaban. Silakan coba lagi.');
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: reply } : m))
        );
      }
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') {
        setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.text.trim())));
      } else {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal terhubung ke server AI. Periksa koneksi lalu coba lagi.';
        setMessages((prev) => prev.filter((m) => m.id !== assistantId && m.id !== userMsg.id));
        setErrorText(message);
        setLastFailedPrompt(trimmed);
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleRetry = () => {
    if (!lastFailedPrompt || isStreaming) return;
    void sendMessage(lastFailedPrompt);
  };

  return (
    <>
      {/* Floating Chat Trigger Button anchored inside the max-w-md app frame */}
      {!isOpen && (
        <div className="fixed bottom-[76px] left-1/2 -translate-x-1/2 w-full max-w-md px-4 flex justify-end pointer-events-none z-40">
          <button
            type="button"
            onClick={handleOpen}
            aria-label="Buka chat AI perkembangan anak"
            className="pointer-events-auto min-h-[46px] pl-3.5 pr-4 rounded-full bg-gradient-to-br from-[#2A9D8F] to-[#218075] hover:from-[#248F82] hover:to-[#1B6E64] active:scale-[0.97] text-white shadow-[0_10px_24px_-6px_rgba(38,70,83,0.45)] border border-white/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#FCF5DE]" strokeWidth={2.3} />
            </span>
            <span className="text-xs font-bold tracking-tight whitespace-nowrap">
              Tanya AI
            </span>
          </button>
        </div>
      )}

      {/* Bottom Sheet / Drawer Panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#264653]/50 backdrop-blur-[2px]"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="kiddo-ai-chat-title"
        >
          <div
            className="w-full max-w-md h-[84dvh] max-h-[720px] bg-[#FFFDF9] rounded-t-3xl shadow-2xl border-t border-[#EAE2D3] flex flex-col overflow-hidden animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle */}
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 bg-[#DFD5C3] rounded-full" />
            </div>

            {/* Header */}
            <header className="px-4 pb-3 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#2A9D8F] to-[#218075] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <MessageCircleHeart className="w-5 h-5" strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <h2
                    id="kiddo-ai-chat-title"
                    className="text-[16px] font-bold text-[#264653] leading-tight truncate"
                  >
                    Tanya Tumbuh Kembang
                  </h2>
                  <p className="text-[11px] text-[#526E79] truncate mt-0.5">
                    Gemini AI · {profile.childName} ({getAgeLabel(profile.ageGroup)})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    disabled={isStreaming}
                    title="Mulai obrolan baru"
                    aria-label="Mulai obrolan baru"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#526E79] hover:bg-[#F7F3EB] hover:text-[#264653] disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Tutup panel chat"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#526E79] hover:bg-[#F7F3EB] hover:text-[#264653] cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Educational Disclaimer Bar */}
            <div className="px-4 py-2 bg-[#FCF5DE]/75 border-y border-[#EFE0A8] flex items-center gap-2 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8A6812] shrink-0" />
              <p className="text-[11px] leading-snug text-[#7F6111]">
                Panduan edukatif &amp; stimulasi harian — bukan pengganti konsultasi dokter anak.
              </p>
            </div>

            {/* Messages Scroll Container */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#FFFDF9]"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  {/* Welcome Card */}
                  <div className="rounded-2xl bg-[#F7F3EB] border border-[#EAE2D3] p-4 space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#1E756B] text-[11px] font-semibold">
                      <Sparkles className="w-3 h-3" />
                      <span>Asisten Parenting Gemini</span>
                    </div>
                    <p className="text-sm font-semibold text-[#264653] leading-snug">
                      Halo Ayah &amp; Bunda! Ada yang ingin ditanyakan tentang perkembangan{' '}
                      {profile.childName}?
                    </p>
                    <p className="text-xs text-[#526E79] leading-relaxed">
                      Tanyakan soal bicara, motorik, emosi/tantrum, rutinitas, atau ide bermain
                      tanpa layar yang sesuai tahap {getAgeLabel(profile.ageGroup)}.
                    </p>
                  </div>

                  {/* Quick Prompt Chips */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B848E] px-1">
                      Contoh Pertanyaan Populer
                    </p>
                    <div className="space-y-2">
                      {quickPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          disabled={isStreaming}
                          className="w-full text-left px-3.5 py-3 rounded-2xl bg-white border border-[#EAE2D3] hover:border-[#2A9D8F] hover:bg-[#F2FAF8] text-xs font-medium text-[#264653] leading-relaxed transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const isEmptyStreaming = !isUser && !msg.text.trim() && isStreaming;

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13.5px] ${
                          isUser
                            ? 'bg-[#264653] text-white rounded-br-md shadow-sm'
                            : 'bg-white border border-[#EAE2D3] text-[#264653] rounded-bl-md shadow-[0_2px_10px_-6px_rgba(38,70,83,0.18)]'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        ) : isEmptyStreaming ? (
                          <div
                            className="flex items-center gap-1.5 py-1.5 px-1"
                            aria-label="Asisten AI sedang mengetik"
                          >
                            <span className="w-2 h-2 rounded-full bg-[#2A9D8F] animate-bounce [animation-delay:-0.25s]" />
                            <span className="w-2 h-2 rounded-full bg-[#2A9D8F] animate-bounce [animation-delay:-0.12s]" />
                            <span className="w-2 h-2 rounded-full bg-[#2A9D8F] animate-bounce" />
                          </div>
                        ) : (
                          <div className="text-[13.5px]">{renderFormattedReply(msg.text)}</div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Inline Error Notice */}
              {errorText && (
                <div
                  role="alert"
                  className="rounded-2xl bg-[#FEF1E4] border border-[#F5D3B3] p-3 flex items-start gap-2.5 text-xs text-[#9C4A1A]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D96B27]" />
                  <div className="flex-1 space-y-2">
                    <p className="leading-relaxed">{errorText}</p>
                    {lastFailedPrompt && (
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#F5D3B3] hover:border-[#D96B27] text-[11px] font-semibold text-[#9C4A1A] cursor-pointer transition-colors"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Coba kirim lagi</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Composer Form */}
            <form
              onSubmit={handleSubmit}
              className="px-3 pt-2.5 pb-3 bg-[#FFFDF9] border-t border-[#EAE2D3] pb-safe shrink-0"
            >
              <div className="flex items-end gap-2 bg-[#F7F3EB] border border-[#EAE2D3] focus-within:border-[#2A9D8F] focus-within:bg-white rounded-2xl px-3 py-2 transition-colors">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  maxLength={1200}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Tanya soal perkembangan ${profile.childName}...`}
                  disabled={isStreaming}
                  className="flex-1 resize-none bg-transparent text-sm text-[#264653] placeholder:text-[#7A929C] focus:outline-none leading-relaxed max-h-[100px] py-1"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStream}
                    aria-label="Hentikan jawaban"
                    title="Hentikan jawaban"
                    className="w-9 h-9 rounded-xl bg-[#264653] hover:bg-[#1B3540] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Kirim pertanyaan"
                    className="w-9 h-9 rounded-xl bg-[#2A9D8F] hover:bg-[#218075] disabled:bg-[#C9D8D6] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <SendHorizontal className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
