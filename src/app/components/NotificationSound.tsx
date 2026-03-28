import { useEffect, useRef } from "react";

export function NotificationSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    // Initialize Web Audio API
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    if (!hasPlayedRef.current) {
      playNotificationSound();
      hasPlayedRef.current = true;
    }
  }, []);

  const playNotificationSound = () => {
    const audioContext = audioContextRef.current;
    if (!audioContext) return;

    // Create a pleasant notification sound using Web Audio API
    const duration = 0.3;
    const frequency1 = 800;
    const frequency2 = 1000;
    const frequency3 = 1200;

    // First beep
    setTimeout(() => playBeep(audioContext, frequency1, duration), 0);
    // Second beep
    setTimeout(() => playBeep(audioContext, frequency2, duration), 350);
    // Third beep
    setTimeout(() => playBeep(audioContext, frequency3, duration * 1.5), 700);
  };

  const playBeep = (audioContext: AudioContext, frequency: number, duration: number) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  };

  return null;
}