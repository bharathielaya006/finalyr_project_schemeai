import { useCallback, useEffect, useRef, useState } from 'react';
import { cleanTextForSpeech, ChatLang } from '@/utils/chatNlp';

const PREFERRED_TTS_LOCALES: Record<ChatLang, string[]> = {
  ta: ['ta-IN', 'ta'],
  hi: ['hi-IN', 'hi'],
  en: ['en-IN', 'en-GB', 'en-US', 'en'],
};

function splitIntoChunks(text: string, maxLen = 170): string[] {
  const sentences = text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return text.trim() ? [text.trim()] : [];

  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if (current.length + s.length + 1 <= maxLen) {
      current = current ? `${current} ${s}` : s;
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        // Hard wrap very long sentence by words
        const words = s.split(/\s+/);
        let piece = '';
        for (const w of words) {
          if (piece.length + w.length + 1 <= maxLen) {
            piece = piece ? `${piece} ${w}` : w;
          } else {
            if (piece) chunks.push(piece);
            piece = w;
          }
        }
        current = piece;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: ChatLang): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const targets = PREFERRED_TTS_LOCALES[lang];
  for (const target of targets) {
    const exact = voices.find((v) => v.lang.toLowerCase() === target.toLowerCase());
    if (exact) return exact;
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(target.toLowerCase()));
    if (prefix) return prefix;
  }
  return null;
}

export function useTextToSpeech() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices() || [];
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    cancelledRef.current = true;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setSpeakingId(null);
  }, [supported]);

  const speak = useCallback(
    (text: string, lang: ChatLang, messageId: string) => {
      if (!supported) return;

      const clean = cleanTextForSpeech(text);
      if (!clean) return;

      // Stop any ongoing speech first
      cancelledRef.current = true;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      const chunks = splitIntoChunks(clean);
      if (chunks.length === 0) return;

      const voices =
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices() || [];
      const voice = pickVoice(voices, lang);
      const targetLocale = PREFERRED_TTS_LOCALES[lang][0];

      cancelledRef.current = false;
      setSpeakingId(messageId);

      const speakChunk = (index: number) => {
        if (cancelledRef.current || index >= chunks.length) {
          setSpeakingId(null);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = voice?.lang || targetLocale;
        if (voice) utterance.voice = voice;
        utterance.rate = lang === 'ta' ? 0.92 : lang === 'hi' ? 0.95 : 1.0;
        utterance.pitch = 1.0;

        utterance.onend = () => {
          if (cancelledRef.current) {
            setSpeakingId(null);
            return;
          }
          speakChunk(index + 1);
        };
        utterance.onerror = () => {
          setSpeakingId(null);
        };

        try {
          window.speechSynthesis.speak(utterance);
        } catch {
          setSpeakingId(null);
        }
      };

      // Small delay after cancel() prevents Chrome from swallowing the first utterance
      setTimeout(() => {
        if (!cancelledRef.current) speakChunk(0);
      }, 60);
    },
    [supported]
  );

  return {
    supported,
    speakingId,
    autoSpeak,
    setAutoSpeak,
    speak,
    stop,
  };
}
