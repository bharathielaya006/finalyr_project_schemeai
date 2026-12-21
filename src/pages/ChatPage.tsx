import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Trash2,
  Bot,
  User as UserIcon,
  Volume2,
  VolumeX,
  Square,
  Check,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { langEnglishNames, langNames } from '@/data/i18n';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import {
  buildLocalizedChatReply,
  ChatLang,
  detectInputLanguage,
  getRepeatPrompt,
  toChatLang,
} from '@/utils/chatNlp';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  lang: ChatLang;
  liked?: boolean | null;
}

async function callHFApi(message: string, replyLang: ChatLang, history: Message[]): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      lang: replyLang,
      langName: langEnglishNames[replyLang],
      history: history.map((m) => ({ role: m.role, text: m.text })),
    }),
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  const data = await res.json();
  if (data.reply) return data.reply;
  throw new Error('No reply from AI');
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ChatPage() {
  const { t, lang } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>(messages);
  messagesRef.current = messages;

  const {
    supported: ttsSupported,
    speakingId,
    autoSpeak,
    setAutoSpeak,
    speak,
    stop: stopSpeaking,
  } = useTextToSpeech();

  const pushAiMessage = useCallback(
    (text: string, replyLang: ChatLang) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}_a`;
      const aiMsg: Message = { id, role: 'ai', text, lang: replyLang };
      setMessages((p) => [...p, aiMsg]);
      if (autoSpeak && ttsSupported) {
        speak(text, replyLang, id);
      }
    },
    [autoSpeak, ttsSupported, speak]
  );

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      stopSpeaking();
      const detectedLang = detectInputLanguage(trimmed, lang);
      const userMsg: Message = {
        id: `${Date.now()}_u`,
        role: 'user',
        text: trimmed,
        lang: detectedLang,
      };
      const prevHistory = messagesRef.current;

      setMessages((p) => [...p, userMsg]);
      setInput('');
      setTyping(true);

      try {
        const aiText = await callHFApi(trimmed, detectedLang, prevHistory);
        pushAiMessage(aiText, detectedLang);
      } catch (err) {
        console.warn('AI API unavailable, using local multilingual matcher:', err);
        const aiText = buildLocalizedChatReply(trimmed, detectedLang);
        pushAiMessage(aiText, detectedLang);
      } finally {
        setTyping(false);
      }
    },
    [lang, pushAiMessage, stopSpeaking]
  );

  const handleUnclearVoice = useCallback(() => {
    const promptLang = toChatLang(lang);
    const repeatText = getRepeatPrompt(promptLang);
    setInput('');
    pushAiMessage(repeatText, promptLang);
  }, [lang, pushAiMessage]);

  const {
    listening,
    processing: voiceProcessing,
    error: voiceError,
    clearError: clearVoiceError,
    toggle: toggleVoice,
    stop: stopVoice,
  } = useSpeechToText({
    lang,
    t,
    currentText: input,
    onTextChange: setInput,
    onFinalTranscript: (transcript) => {
      if (transcript.trim()) {
        void send(transcript);
      }
    },
    onUnclear: handleUnclearVoice,
  });

  // Initialize or update initial greeting when UI language changes (before conversation starts)
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [{ id: 'init', role: 'ai', text: t('chatWelcome'), lang: toChatLang(lang) }];
      }
      return prev;
    });
  }, [lang, t]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const handleToggleVoice = () => {
    stopSpeaking();
    clearVoiceError();
    void toggleVoice();
  };

  const handleClearChat = () => {
    stopSpeaking();
    if (listening) stopVoice();
    clearVoiceError();
    setMessages([{ id: 'init', role: 'ai', text: t('chatWelcome'), lang: toChatLang(lang) }]);
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const suggestedQuestions = [t('sq1'), t('sq2'), t('sq3'), t('sq4'), t('sq5'), t('sq6')];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col h-[calc(100vh-4.5rem)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-royal-600 dark:text-royal-400 flex-shrink-0" />
            <span className="truncate">{t('chatTitle')}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{t('chatSub')}</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {ttsSupported && (
            <button
              type="button"
              onClick={() => {
                if (autoSpeak && speakingId) stopSpeaking();
                setAutoSpeak((prev) => !prev);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition-colors ${
                autoSpeak
                  ? 'bg-royal-50 dark:bg-royal-900/30 text-royal-700 dark:text-royal-300 border-royal-200 dark:border-royal-800'
                  : 'bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}
              title={autoSpeak ? t('autoSpeakOn') : t('autoSpeakOff')}
            >
              {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {autoSpeak ? t('autoSpeakOn') : t('autoSpeakOff')}
              </span>
            </button>
          )}

          <button
            onClick={handleClearChat}
            className="btn-ghost !p-2 text-xs flex items-center gap-1.5 text-slate-500"
            title={t('clearChat')}
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">{t('clearChat')}</span>
          </button>
        </div>
      </div>

      {/* Suggested chips (show only if 1 message) */}
      {messages.length === 1 && (
        <div className="py-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
            {t('suggestedQuestions')}
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => void send(q)}
                className="chip text-xs hover:border-royal-400 hover:text-royal-600 transition-all text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        {messages.map((m) => {
          const isSpeakingThis = speakingId === m.id;
          return (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'ai' && (
                <div className="w-8 h-8 rounded-xl gradient-btn flex items-center justify-center flex-shrink-0 mt-0.5 shadow-soft">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-2xl rounded-2xl p-4 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-royal-600 text-white shadow-soft rounded-br-sm'
                    : 'card border border-slate-200/80 dark:border-slate-800 rounded-bl-sm whitespace-pre-line'
                }`}
              >
                <div>{m.role === 'ai' ? renderFormattedText(m.text) : m.text}</div>
                {m.role === 'ai' && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-400">
                    <div className="flex items-center gap-2.5">
                      {ttsSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            isSpeakingThis ? stopSpeaking() : speak(m.text, m.lang, m.id)
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg transition-colors ${
                            isSpeakingThis
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-medium'
                              : 'hover:bg-royal-50 dark:hover:bg-royal-900/30 hover:text-royal-600 dark:hover:text-royal-300'
                          }`}
                          title={isSpeakingThis ? t('stopSpeaking') : t('listenResponse')}
                        >
                          {isSpeakingThis ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              <span>{t('stopSpeaking')}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>{t('listenResponse')}</span>
                            </>
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => copyMessage(m.id, m.text)}
                        className="hover:text-royal-600 transition-colors"
                        title={copiedId === m.id ? t('copied') : t('copy')}
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          setMessages((p) =>
                            p.map((x) => (x.id === m.id ? { ...x, liked: true } : x))
                          )
                        }
                        className={`hover:text-emerald2-600 transition-colors ${
                          m.liked === true ? 'text-emerald2-600' : ''
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          setMessages((p) =>
                            p.map((x) => (x.id === m.id ? { ...x, liked: false } : x))
                          )
                        }
                        className={`hover:text-rose-600 transition-colors ${
                          m.liked === false ? 'text-rose-600' : ''
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {langNames[m.lang]}
                    </span>
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <UserIcon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        {typing && (
          <div className="flex gap-3 justify-start items-center">
            <div className="w-8 h-8 rounded-xl gradient-btn flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="card px-4 py-3 rounded-2xl flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-royal-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-royal-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-royal-600 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input area */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
        {listening && (
          <div className="mb-2 text-xs text-rose-500 font-medium flex items-center gap-2 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            {t('listening')} ({langNames[toChatLang(lang)]})
          </div>
        )}
        {voiceProcessing && (
          <div className="mb-2 text-xs text-royal-600 dark:text-royal-400 font-medium flex items-center gap-2">
            <span className="w-3 h-3 border-2 border-royal-500/30 border-t-royal-600 rounded-full animate-spin" />
            {t('voiceProcessing')}
          </div>
        )}
        {voiceError && (
          <div className="mb-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 px-3 py-2 rounded-xl flex items-center justify-between gap-2">
            <span>{voiceError}</span>
            <button
              type="button"
              onClick={clearVoiceError}
              className="text-rose-500 hover:text-rose-700 font-semibold"
              aria-label={t('close')}
            >
              ×
            </button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (listening) stopVoice();
            void send(input);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chatPlaceholder')}
              className="input pr-12 text-sm py-3"
            />
            <button
              type="button"
              onClick={handleToggleVoice}
              disabled={voiceProcessing}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                listening
                  ? 'text-rose-500 bg-rose-50 dark:bg-rose-900/30 animate-pulse'
                  : 'text-slate-400 hover:text-royal-600'
              }`}
              title={listening ? t('voiceStop') : t('ufVoiceInput')}
              aria-label={listening ? t('voiceStop') : t('ufVoiceInput')}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={!input.trim()}
            className="btn-primary !p-3 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={t('send')}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[11px] text-slate-400 text-center mt-2">{t('disclaimer')}</p>
      </div>
    </div>
  );
}
