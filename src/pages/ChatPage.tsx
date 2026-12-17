import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Mic,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Trash2,
  Bot,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { schemes, Scheme } from '@/data/schemes';
import { Lang, speechLocales, langEnglishNames } from '@/data/i18n';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  liked?: boolean | null;
}

function generateResponse(
  query: string,
  t: (key: string) => string,
  tCategory: (cat: string) => string,
  localizeScheme: (s: Scheme) => Scheme
): string {
  const q = query.toLowerCase();
  const matched = schemes.filter((s) => {
    const loc = localizeScheme(s);
    const hay = (
      s.name + ' ' + s.category + ' ' + s.shortDescription + ' ' + s.tags.join(' ') + ' ' +
      loc.name + ' ' + loc.shortDescription + ' ' + tCategory(s.category)
    ).toLowerCase();
    return (
      s.tags.some((tag) => q.includes(tag.toLowerCase())) ||
      q.includes(s.category.toLowerCase()) ||
      q.includes(tCategory(s.category).toLowerCase()) ||
      s.name.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w.toLowerCase())) ||
      loc.name.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w.toLowerCase())) ||
      hay.split(/\s+/).some((w) => w.length > 3 && q.includes(w))
    );
  });

  if (matched.length === 0) {
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('வணக்கம்') || q.includes('नमस्ते')) {
      return t('chatGreetReply');
    }
    return t('chatNoMatchReply');
  }

  const top = matched.slice(0, 3);
  let response = `${t('chatMatchHeader').replace('{n}', String(top.length))}\n\n`;
  top.forEach((s, i) => {
    const loc = localizeScheme(s);
    response += `${i + 1}. **${loc.name}** (${tCategory(s.category)})\n   ${loc.shortDescription}\n   ${t('chatMatchBenefit')}: ${loc.benefits[0]}\n\n`;
  });
  response += t('chatMatchFooter');
  return response;
}

async function callHFApi(message: string, lang: Lang, history: Message[]): Promise<string> {
  const res = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, lang, langName: langEnglishNames[lang], history }),
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  const data = await res.json();
  if (data.reply) return data.reply;
  throw new Error('No reply from AI');
}

export default function ChatPage() {
  const { t, tCategory, localizeScheme, lang } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Initialize or update initial greeting when lang changes if chat hasn't started
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [{ id: 'init', role: 'ai', text: t('chatWelcome') }];
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now() + 'u', role: 'user', text };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const currentHistory = messages; // capture before state update
      const aiText = await callHFApi(text, lang, currentHistory);
      setMessages((p) => [...p, { id: Date.now() + 'a', role: 'ai', text: aiText }]);
    } catch (err) {
      console.warn('HF API failed, using local fallback:', err);
      const aiText = generateResponse(text, t, tCategory, localizeScheme);
      setMessages((p) => [...p, { id: Date.now() + 'a', role: 'ai', text: aiText }]);
    } finally {
      setTyping(false);
    }
  };


  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert(t('voiceNotSupported'));
      return;
    }
    const rec = new SR();
    rec.lang = speechLocales[lang] || 'en-US';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const suggestedQuestions = [
    t('sq1'),
    t('sq2'),
    t('sq3'),
    t('sq4'),
    t('sq5'),
    t('sq6'),
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col h-[calc(100vh-4.5rem)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-royal-600 dark:text-royal-400" />
            {t('chatTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{t('chatSub')}</p>
        </div>
        <button
          onClick={() => setMessages([{ id: 'init', role: 'ai', text: t('chatWelcome') }])}
          className="btn-ghost !p-2 text-xs flex items-center gap-1.5 text-slate-500"
          title={t('clearChat')}
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">{t('clearChat')}</span>
        </button>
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
                onClick={() => send(q)}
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
        {messages.map((m) => (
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
              <p>{m.text}</p>
              {m.role === 'ai' && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyMessage(m.text)}
                      className="hover:text-royal-600 transition-colors"
                      title={t('copy')}
                    >
                      <Copy className="w-3.5 h-3.5" />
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
                </div>
              )}
            </div>
            {m.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <UserIcon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </div>
            )}
          </div>
        ))}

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
            {t('listening')}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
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
              onClick={startVoice}
              className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                listening
                  ? 'text-rose-500 bg-rose-50 dark:bg-rose-900/30'
                  : 'text-slate-400 hover:text-royal-600'
              }`}
              title={t('ufVoiceInput')}
            >
              <Mic className="w-4 h-4" />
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
