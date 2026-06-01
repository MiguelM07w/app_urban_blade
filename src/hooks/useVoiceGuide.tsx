import { useEffect, useCallback, useRef } from 'react';
import * as Speech from 'expo-speech';
import { AppState, AppStateStatus } from 'react-native';
import { useAccessible } from '../context/AccessibilityContext';

interface VoiceGuideOptions {
  screenName: string;
  elements?: string[];
  autoAnnounce?: boolean;
  delay?: number;
}

export function useVoiceGuide({ screenName, elements = [], autoAnnounce = true, delay = 800 }: VoiceGuideOptions) {
  const { accessibleMode, voiceGuide } = useAccessible();
  const isActive = accessibleMode || voiceGuide;
  const hasAnnounced = useRef(false);
  const appState = useRef(AppState.currentState);

  const speak = useCallback((text: string, options?: { rate?: number; force?: boolean }) => {
    if (!isActive && !options?.force) return;
    Speech.stop();
    Speech.speak(text, {
      language: 'es-MX',
      rate: options?.rate || 0.82,
    });
  }, [isActive]);

  // Announce screen on mount/focus
  useEffect(() => {
    if (!isActive || !autoAnnounce) return;
    hasAnnounced.current = false;

    const timer = setTimeout(() => {
      if (hasAnnounced.current) return;
      hasAnnounced.current = true;

      let announcement = `Estás en ${screenName}.`;
      if (elements.length > 0) {
        announcement += ` En esta pantalla encontrarás: ${elements.join(', ')}.`;
      }
      announcement += ' Usa los botones para navegar. La guía de voz te acompañará en cada acción.';

      Speech.stop();
      Speech.speak(announcement, { language: 'es-MX', rate: 0.82 });
    }, delay);

    return () => {
      clearTimeout(timer);
      Speech.stop();
    };
  }, [isActive, screenName, autoAnnounce]);

  // Resume speech when app comes back to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (appState.current.match(/background/) && next === 'active' && isActive) {
        setTimeout(() => {
          speak(`De vuelta en ${screenName}.`);
        }, 500);
      }
      appState.current = next;
    });
    return () => sub.remove();
  }, [isActive, screenName, speak]);

  const announceElement = useCallback((elementName: string, extra?: string) => {
    if (!isActive) return;
    const text = extra ? `${elementName}. ${extra}` : elementName;
    Speech.stop();
    Speech.speak(text, { language: 'es-MX', rate: 0.85 });
  }, [isActive]);

  const announceAction = useCallback((action: string) => {
    if (!isActive) return;
    Speech.stop();
    Speech.speak(action, { language: 'es-MX', rate: 0.85 });
  }, [isActive]);

  const announceError = useCallback((error: string) => {
    if (!isActive) return;
    Speech.stop();
    Speech.speak(`Atención: ${error}`, { language: 'es-MX', rate: 0.80 });
  }, [isActive]);

  const announceSuccess = useCallback((success: string) => {
    if (!isActive) return;
    Speech.stop();
    Speech.speak(success, { language: 'es-MX', rate: 0.85 });
  }, [isActive]);

  const announceNavigation = useCallback((destination: string) => {
    if (!isActive) return;
    Speech.stop();
    Speech.speak(`Navegando a ${destination}.`, { language: 'es-MX', rate: 0.85 });
  }, [isActive]);

  const stop = useCallback(() => {
    Speech.stop();
  }, []);

  return {
    speak,
    announceElement,
    announceAction,
    announceError,
    announceSuccess,
    announceNavigation,
    stop,
    isActive,
  };
}
