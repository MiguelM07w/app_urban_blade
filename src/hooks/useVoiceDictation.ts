import { useState, useEffect, useCallback } from 'react';
import Voice from '@react-native-voice/voice';
import * as Speech from 'expo-speech';

interface UseVoiceDictationReturn {
  isListening: boolean;
  recognizedText: string;
  errorMsg: string | null;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  clearText: () => void;
  speak: (message: string, callback?: () => void) => void;
  stopSpeaking: () => void;
  isSpeaking: boolean;
}

export function useVoiceDictation(): UseVoiceDictationReturn {
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  /* ── Setup Voice listeners ── */
  useEffect(() => {
    const onSpeechStart = () => setIsListening(true);
    const onSpeechEnd = () => setIsListening(false);
    const onSpeechResults = (e: any) => {
      if (e.value && e.value.length > 0) {
        setRecognizedText(e.value[0]);
      }
    };
    const onSpeechError = (e: any) => {
      const msg = e.error?.message || 'Error de reconocimiento de voz';
      setErrorMsg(msg);
      setIsListening(false);
    };

    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(() => Voice.removeAllListeners()).catch(() => {});
    };
  }, []);

  /* ── Start listening ── */
  const startListening = useCallback(async () => {
    try {
      setRecognizedText('');
      setErrorMsg(null);
      // Stop any ongoing speech first
      Speech.stop();
      await Voice.start('es-MX');
    } catch (e: any) {
      try {
        // Fallback to es-ES if es-MX not available
        await Voice.start('es-ES');
      } catch {
        setErrorMsg('No se pudo iniciar el reconocimiento de voz');
      }
    }
  }, []);

  /* ── Stop listening ── */
  const stopListening = useCallback(async () => {
    try {
      await Voice.stop();
    } catch {}
  }, []);

  /* ── Speak (TTS) ── */
  const speak = useCallback((message: string, callback?: () => void) => {
    setIsSpeaking(true);
    Speech.speak(message, {
      language: 'es-MX',
      rate: 0.9,
      pitch: 1.0,
      onDone: () => {
        setIsSpeaking(false);
        callback?.();
      },
      onError: () => {
        setIsSpeaking(false);
        callback?.();
      },
    });
  }, []);

  const stopSpeaking = useCallback(() => {
    Speech.stop();
    setIsSpeaking(false);
  }, []);

  const clearText = useCallback(() => {
    setRecognizedText('');
  }, []);

  return {
    isListening,
    recognizedText,
    errorMsg,
    startListening,
    stopListening,
    clearText,
    speak,
    stopSpeaking,
    isSpeaking,
  };
}
