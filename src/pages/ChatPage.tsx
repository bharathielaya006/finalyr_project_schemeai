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
import { schemes } from '@/data/schemes';
import { Lang } from '@/data/i18n';
import { getLocalizedScheme } from '@/data/schemeTranslations';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  liked?: boolean | null;
}

function generateResponse(query: string, lang: Lang): string {
  const q = query.toLowerCase();
  const matched = schemes.filter((s) => {
    const hay = (s.name + s.category + s.shortDescription + s.tags.join(' ')).toLowerCase();
    return (
      s.tags.some((t) => q.includes(t.toLowerCase())) ||
      q.includes(s.category.toLowerCase()) ||
      s.name.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w.toLowerCase())) ||
      (q.includes('farmer') || q.includes('விவசாய') || q.includes('किसान')) && s.category === 'Farmer' ||
      (q.includes('scholarship') || q.includes('உதவித்தொகை') || q.includes('छात्रवृत्ति')) && s.category === 'Scholarship' ||
      (q.includes('loan') || q.includes('கடன்') || q.includes('ऋण')) && (s.category === 'Startup' || s.category === 'Education Loan') ||
      (q.includes('pension') || q.includes('ஓய்வூதியம்') || q.includes('पेंशन')) && s.category === 'Senior Citizen' ||
      (q.includes('health') || q.includes('மருத்துவம்') || q.includes('स्वास्थ्य')) && s.category === 'Health'
    );
  });

  if (matched.length === 0) {
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('வணக்கம்') || q.includes('नमस्ते')) {
      if (lang === 'ta') {
        return 'வணக்கம்! நான் SchemeAI. விவசாயத் திட்டங்கள், கல்வி உதவித்தொகைகள், தொழில் தொடக்கக் கடன்கள், பெண்கள் நலன், மருத்துவக் காப்பீடு போன்றவை குறித்த எந்தவொரு கேள்வியையும் கேட்கலாம். உங்களுக்கு என்ன விவரம் தேவை?';
      }
      if (lang === 'hi') {
        return 'नमस्ते! मैं SchemeAI हूँ। आप मुझसे किसान योजनाओं, छात्रवृत्तियों, स्टार्टअप लोन, महिला कल्याण और स्वास्थ्य बीमा के बारे में पूछ सकते हैं। आप क्या जानना चाहते हैं?';
      }
      return "Hello! I'm SchemeAI, your assistant for government schemes and scholarships. You can ask me about farmer schemes, scholarships, startup loans, women welfare, health insurance, and more. What would you like to know?";
    }

    if (lang === 'ta') {
      return 'மன்னிக்கவும், உங்கள் கேள்விக்கு பொருத்தமான குறிப்பிட்ட திட்டம் கிடைக்கவில்லை. "விவசாய திட்டங்கள்", "மாணவர் உதவித்தொகை", "பெண்கள் கடன்", அல்லது "மருத்துவ காப்பீடு" என்று கேட்டுப் பாருங்கள். தனிப்பயனாக்கப்பட்ட பரிந்துரைகளுக்கு "பரிந்துரைகள்" பக்கத்தையும் பயன்படுத்தலாம்.';
    }
    if (lang === 'hi') {
      return 'क्षमा करें, मुझे इस सवाल के लिए सटीक योजना नहीं मिली। कृपया "किसान योजनाएं", "छात्रवृत्ति", "व्यापार लोन", या "स्वास्थ्य बीमा" जैसे विषयों पर पूछें। अधिक सटीक परिणामों के लिए आप "सिफारिशें" पेज का उपयोग कर सकते हैं।';
    }
    return 'I could not find exact matching schemes for that query. Try asking about categories like farmer schemes, scholarships, startup loans, women welfare, senior citizen pensions, or health insurance. You can also use the Recommendations page for personalized results.';
  }

  const top = matched.slice(0, 3);

  if (lang === 'ta') {
    let response = `உங்கள் கேள்விக்கு தொடர்புடைய ${top.length} அரசு திட்டங்கள் இதோ:\n\n`;
    top.forEach((s, i) => {
      const loc = getLocalizedScheme(s, 'ta');
      response += `${i + 1}. **${loc.name}**\n   ${loc.shortDescription}\n   முக்கிய நன்மை: ${loc.benefits[0]}\n\n`;
    });
    response += `இவற்றில் ஏதேனும் ஒரு திட்டத்தைப் பற்றி கூடுதல் தகவல்களை அறிய விரும்புகிறீர்களா? அல்லது மேல் மெனுவில் உள்ள "பரிந்துரைகள்" பக்கத்தில் உங்கள் சுயவிவரத்தை நிரப்பி தகுதி மதிப்பெண்ணைப் பெறலாம்.`;
    return response;
  }

  if (lang === 'hi') {
    let response = `आपके प्रश्न के अनुसार ये ${top.length} प्रमुख सरकारी योजनाएं उपयुक्त हैं:\n\n`;
    top.forEach((s, i) => {
      const loc = getLocalizedScheme(s, 'hi');
      response += `${i + 1}. **${loc.name}**\n   ${loc.shortDescription}\n   मुख्य लाभ: ${loc.benefits[0]}\n\n`;
    });
    response += `क्या आप इनमें से किसी योजना के बारे में और विस्तार से जानना चाहते हैं? आप "सिफारिशें" पेज पर जाकर अपनी पात्रता स्कोर भी देख सकते हैं।`;
    return response;
  }

  let response = `Based on your question, here are ${top.length} relevant scheme${top.length > 1 ? 's' : ''}:\n\n`;
  top.forEach((s, i) => {
    response += `${i + 1}. **${s.name}** (${s.category})\n   ${s.shortDescription}\n   Benefits: ${s.benefits[0]}\n\n`;
  });
  response += `Would you like more details on any of these? You can also check the Recommendations page for personalized eligibility scores.`;
  return response;
}

async function callHFApi(message: string, lang: Lang, history: Message[]): Promise<string> {
  const res = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, lang, history }),
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  const data = await res.json();
  if (data.reply) return data.reply;
  throw new Error('No reply from AI');
}

export default function ChatPage() {
  const { t, lang } = useApp();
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
      const aiText = generateResponse(text, lang);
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
    rec.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-US';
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
              title="Voice Input"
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
