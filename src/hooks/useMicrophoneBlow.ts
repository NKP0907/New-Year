import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeAirflowEnergy } from '../utils/fireworksMath';

export type MicStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported';

interface UseMicrophoneBlowReturn {
  status: MicStatus;
  intensity: number;
  start: () => Promise<void>;
  stop: () => void;
}

/**
 * Privacy-first local microphone airflow detector using Web Audio API.
 * Never records, stores, or transmits audio. Stops all tracks on stop() or unmount.
 */
export function useMicrophoneBlow(): UseMicrophoneBlowReturn {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [intensity, setIntensity] = useState<number>(0);

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const smoothRef = useRef<number>(0);

  const stop = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    analyserRef.current = null;
    smoothRef.current = 0;
    setIntensity(0);
    setStatus((prev) => (prev === 'active' || prev === 'requesting' ? 'idle' : prev));
  }, []);

  const start = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setStatus('unsupported');
      return;
    }

    stop();
    setStatus('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        stream.getTracks().forEach((t) => t.stop());
        setStatus('unsupported');
        return;
      }

      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);

      streamRef.current = stream;
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      setStatus('active');

      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(data);

        let sumSquares = 0;
        for (let i = 0; i < data.length; i++) {
          const sample = (data[i] - 128) / 128;
          sumSquares += sample * sample;
        }
        const rms = Math.sqrt(sumSquares / data.length);
        const normalized = normalizeAirflowEnergy(rms, 0.045, 0.28);

        // Smooth decay so short breaths inflate steadily without jitter
        smoothRef.current =
          normalized > smoothRef.current
            ? smoothRef.current * 0.55 + normalized * 0.45
            : smoothRef.current * 0.88 + normalized * 0.12;

        setIntensity(smoothRef.current);
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    } catch {
      stop();
      setStatus('denied');
    }
  }, [stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { status, intensity, start, stop };
}
