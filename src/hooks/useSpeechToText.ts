import { useCallback, useEffect, useRef, useState } from 'react';
import { Lang, speechLocaleFallbacks, speechLocales } from '@/data/i18n';
import { isUnclearTranscript } from '@/utils/chatNlp';

interface UseSpeechToTextOptions {
  lang: Lang;
  t: (key: string) => string;
  currentText: string;
  onTextChange: (text: string) => void;
  onFinalTranscript?: (transcript: string, confidence?: number) => void;
  onUnclear?: (reason: 'no-speech' | 'low-confidence') => void;
}

export function useSpeechToText({
  lang,
  t,
  currentText,
  onTextChange,
  onFinalTranscript,
  onUnclear,
}: UseSpeechToTextOptions) {
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recRef = useRef<any>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const baseTextRef = useRef('');
  const finalTranscriptRef = useRef('');
  const lastInterimRef = useRef('');
  const confidenceRef = useRef<number | undefined>(undefined);
  const handledEndRef = useRef(false);
  const manualStopRef = useRef(false);

  const onTextChangeRef = useRef(onTextChange);
  onTextChangeRef.current = onTextChange;

  const onFinalTranscriptRef = useRef(onFinalTranscript);
  onFinalTranscriptRef.current = onFinalTranscript;

  const onUnclearRef = useRef(onUnclear);
  onUnclearRef.current = onUnclear;

  const currentTextRef = useRef(currentText);
  currentTextRef.current = currentText;

  const tRef = useRef(t);
  tRef.current = t;

  const cleanupMedia = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
    chunksRef.current = [];
  }, []);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore if already stopped
      }
      recRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        cleanupMedia();
      }
    }
    setListening(false);
  }, [cleanupMedia]);

  // Stop active listening if language changes or component unmounts
  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          // ignore
        }
        recRef.current = null;
      }
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMedia();
      setListening(false);
    };
  }, [lang, cleanupMedia]);

  const startMediaFallback = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        cleanupMedia();
        setListening(false);
        if (blob.size < 200) return;

        setProcessing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('read_failed'));
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              lang,
            }),
          });
          if (!resp.ok) {
            throw new Error('asr_unavailable');
          }
          const data = await resp.json();
          const spokenText = (data.text || '').trim();
          if (spokenText && !isUnclearTranscript(spokenText)) {
            const prefix = baseTextRef.current.trim();
            onTextChangeRef.current(prefix ? `${prefix} ${spokenText}` : spokenText);
            onFinalTranscriptRef.current?.(spokenText, 1);
          } else {
            setError(tRef.current('voiceNoSpeech'));
            onUnclearRef.current?.('no-speech');
          }
        } catch {
          setError(tRef.current('voiceNetworkError'));
        } finally {
          setProcessing(false);
        }
      };

      setListening(true);
      recorder.start();
      return true;
    } catch (err: any) {
      cleanupMedia();
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError(tRef.current('voiceMicDenied'));
      } else if (err?.name === 'NotFoundError') {
        setError(tRef.current('voiceNoMic'));
      } else {
        setError(tRef.current('voiceNotSupported'));
      }
      return false;
    }
  }, [cleanupMedia, lang]);

  const startWebSpeech = useCallback(
    (localeIndex: number, locales: string[]) => {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SR) {
        void startMediaFallback().then((started) => {
          if (!started) setError((prev) => prev || tRef.current('voiceNotSupported'));
        });
        return;
      }

      const rec = new SR();
      recRef.current = rec;
      rec.lang = locales[localeIndex] || 'en-IN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setListening(true);
        setError(null);
      };

      rec.onresult = (e: any) => {
        let interim = '';
        let finalChunk = '';
        let minConfidence = confidenceRef.current;

        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          const alt = result?.[0];
          const piece = alt?.transcript || '';
          if (result?.isFinal) {
            finalChunk += piece;
            if (typeof alt?.confidence === 'number' && alt.confidence > 0) {
              minConfidence =
                minConfidence == null ? alt.confidence : Math.min(minConfidence, alt.confidence);
            }
          } else {
            interim += piece;
          }
        }
        if (finalChunk) {
          finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalChunk}`.trim();
          confidenceRef.current = minConfidence;
        }
        lastInterimRef.current = interim.trim();
        const spoken = `${finalTranscriptRef.current} ${interim}`.trim();
        const prefix = baseTextRef.current.trim();
        onTextChangeRef.current(prefix && spoken ? `${prefix} ${spoken}` : spoken || prefix);
      };

      rec.onerror = (e: any) => {
        const code = e?.error;
        if (manualStopRef.current || code === 'aborted') {
          setListening(false);
          recRef.current = null;
          return;
        }

        if (code === 'language-not-supported' && localeIndex + 1 < locales.length) {
          recRef.current = null;
          startWebSpeech(localeIndex + 1, locales);
          return;
        }

        handledEndRef.current = true;
        setListening(false);
        recRef.current = null;

        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setError(tRef.current('voiceMicDenied'));
        } else if (code === 'audio-capture') {
          setError(tRef.current('voiceNoMic'));
        } else if (code === 'no-speech') {
          setError(tRef.current('voiceNoSpeech'));
          onUnclearRef.current?.('no-speech');
        } else if (code === 'network') {
          // Try server-side Whisper fallback when browser speech service cannot connect
          void startMediaFallback().then((started) => {
            if (!started) setError(tRef.current('voiceNetworkError'));
          });
        } else {
          setError(tRef.current('voiceNotSupported'));
        }
      };

      rec.onend = () => {
        setListening(false);
        recRef.current = null;
        if (handledEndRef.current) return;

        const transcript = (finalTranscriptRef.current || lastInterimRef.current).trim();
        if (!transcript) {
          if (!manualStopRef.current) {
            onUnclearRef.current?.('no-speech');
          }
          return;
        }

        if (isUnclearTranscript(transcript, confidenceRef.current)) {
          onUnclearRef.current?.('low-confidence');
        } else {
          onFinalTranscriptRef.current?.(transcript, confidenceRef.current);
        }
      };

      try {
        setListening(true);
        rec.start();
      } catch {
        setListening(false);
        recRef.current = null;
        if (localeIndex + 1 < locales.length) {
          startWebSpeech(localeIndex + 1, locales);
        } else {
          setError(tRef.current('voiceNotSupported'));
        }
      }
    },
    [startMediaFallback]
  );

  const toggle = useCallback(async () => {
    setError(null);
    if (listening || processing) {
      stop();
      return;
    }

    manualStopRef.current = false;
    handledEndRef.current = false;
    baseTextRef.current = currentTextRef.current;
    finalTranscriptRef.current = '';
    lastInterimRef.current = '';
    confidenceRef.current = undefined;

    const primary = speechLocales[lang] || 'en-IN';
    const fallbacks = speechLocaleFallbacks[lang] || ['en-IN'];
    const locales = Array.from(new Set([primary, ...fallbacks, 'en-IN']));

    startWebSpeech(0, locales);
  }, [lang, listening, processing, startWebSpeech, stop]);

  return {
    listening,
    processing,
    error,
    clearError: () => setError(null),
    toggle,
    stop,
  };
}
