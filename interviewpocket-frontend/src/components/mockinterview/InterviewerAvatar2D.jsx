import React, { useState, useEffect } from 'react';
import { Volume2, Mic } from 'lucide-react';

/**
 * Clean 2D Animated Interviewer Avatar ("Sarah Jenkins")
 * Features natural eye blinking, multi-frame lip-sync cadence while speaking,
 * and an equalizer bar indicator synchronized to TTS speech state.
 */
export default function InterviewerAvatar2D({ isSpeaking = false, isListening = false, isPaused = false }) {
  const [mouthFrame, setMouthFrame] = useState(0); // 0=rest, 1=mid, 2=open, 3=wide
  const [isBlinking, setIsBlinking] = useState(false);

  // Smooth multi-frame lip-sync cadence while speaking
  useEffect(() => {
    if (!isSpeaking || isPaused) {
      setMouthFrame(0);
      return;
    }

    const pattern = [1, 3, 2, 1, 2, 0, 2, 3];
    let step = 0;
    const interval = setInterval(() => {
      setMouthFrame(pattern[step % pattern.length]);
      step += 1;
    }, 135);

    return () => clearInterval(interval);
  }, [isSpeaking, isPaused]);

  // Periodic natural blink every ~4 seconds
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 4200);

    return () => clearInterval(blinkInterval);
  }, []);

  const mouthRy = isSpeaking
    ? [1.5, 3.2, 5.0, 4.0][mouthFrame] || 2.5
    : 1.4;
  const mouthRx = isSpeaking
    ? [6.5, 7.2, 6.2, 8.2][mouthFrame] || 7.0
    : 6.5;

  const eqHeights = isSpeaking
    ? [
        [10, 18, 24, 14, 9],
        [16, 24, 12, 22, 15],
        [22, 12, 20, 16, 24],
        [12, 20, 24, 10, 14]
      ][mouthFrame] || [10, 16, 20, 16, 10]
    : [6, 6, 6, 6, 6];

  const borderColor = isPaused
    ? '#64748B'
    : isSpeaking
      ? '#D4A017'
      : isListening
        ? '#2E8B57'
        : '#334155';

  const haloShadow = isPaused
    ? 'none'
    : isSpeaking
      ? '0 0 26px rgba(212, 160, 23, 0.45)'
      : isListening
        ? '0 0 20px rgba(46, 139, 87, 0.35)'
        : '0 6px 18px rgba(0, 0, 0, 0.3)';

  return (
    <div className="d-flex flex-column align-items-center justify-content-center my-auto py-3 text-center">
      {/* Avatar Circle with Reactive Halo */}
      <div
        className="position-relative d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{
          width: '146px',
          height: '146px',
          background: 'radial-gradient(circle at 50% 35%, #23385C 0%, #14213D 75%)',
          border: `3px solid ${borderColor}`,
          boxShadow: haloShadow,
          transition: 'border-color 0.25s ease, box-shadow 0.25s ease'
        }}
      >
        <svg width="102" height="102" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Back Hair */}
          <path d="M20 42C20 20 34 11 50 11C66 11 80 20 80 42V60C80 65 74 68 70 68H30C26 68 20 65 20 60V42Z" fill="#241612" />
          {/* Neck */}
          <rect x="43" y="61" width="14" height="12" rx="4" fill="#E8BE9E" />
          {/* Head */}
          <circle cx="50" cy="41" r="24" fill="#F4D0B6" />
          {/* Front Hair Wave */}
          <path d="M26 39C26 23 36 14 50 14C64 14 74 23 74 39C70 28 60 22 48 23C38 24 30 30 26 39Z" fill="#2C1B15" />
          {/* Eyes (Blink smoothly) */}
          <ellipse cx="40.5" cy="39" rx="2.9" ry={isBlinking ? '0.6' : '3.3'} fill="#1E293B" />
          <ellipse cx="59.5" cy="39" rx="2.9" ry={isBlinking ? '0.6' : '3.3'} fill="#1E293B" />
          {!isBlinking && (
            <>
              <circle cx="41.3" cy="38" r="0.9" fill="#FFFFFF" />
              <circle cx="60.3" cy="38" r="0.9" fill="#FFFFFF" />
            </>
          )}
          {/* Eyebrows */}
          <path d="M35.5 33Q40.5 30.5 44.5 32.8" stroke="#2C1B15" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M55.5 32.8Q59.5 30.5 64.5 33" stroke="#2C1B15" strokeWidth="1.8" strokeLinecap="round" />
          {/* Nose */}
          <path d="M50 40.5V45.5" stroke="#D8A084" strokeWidth="1.8" strokeLinecap="round" />
          {/* Animated Mouth */}
          <ellipse
            cx="50"
            cy="53.5"
            rx={mouthRx}
            ry={mouthRy}
            fill={isSpeaking && mouthFrame >= 2 ? '#7F1D1D' : '#C25953'}
            style={{ transition: 'all 0.08s ease-out' }}
          />
          {isSpeaking && mouthFrame >= 2 && (
            <path d="M45 51.8H55" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          )}
          {/* Executive Blazer & Gold Accent */}
          <path d="M18 92C18 74 31 67 50 67C69 67 82 74 82 92H18Z" fill="#14213D" />
          <path d="M41 67L50 83L59 67H41Z" fill="#FFFFFF" />
          <path d="M47 81H53L51 92H49L47 81Z" fill="#D4A017" />
        </svg>

        {/* Corner Indicator Badge */}
        {(isSpeaking || isListening) && !isPaused && (
          <div
            className="position-absolute bottom-0 end-0 p-1 rounded-circle d-flex align-items-center justify-content-center shadow"
            style={{
              width: '32px',
              height: '32px',
              backgroundColor: isSpeaking ? '#D4A017' : '#2E8B57',
              color: isSpeaking ? '#14213D' : '#FFFFFF',
              border: '2px solid #0F172A'
            }}
          >
            {isSpeaking ? <Volume2 size={15} /> : <Mic size={15} />}
          </div>
        )}
      </div>

      {/* Interviewer Title */}
      <div className="fw-bold text-white small">Sarah Jenkins</div>
      <div className="text-muted small mb-2" style={{ fontSize: '0.75rem' }}>
        AI Technical Bar-Raiser
      </div>

      {/* Equalizer Audio Waveform */}
      <div
        className="d-inline-flex align-items-center justify-content-center gap-1 px-3 py-1 rounded-pill"
        style={{
          height: '30px',
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        {eqHeights.map((h, i) => (
          <span
            key={i}
            style={{
              width: '4px',
              height: `${h}px`,
              borderRadius: '2px',
              backgroundColor: isSpeaking ? '#D4A017' : isListening ? '#34D399' : '#475569',
              transition: 'height 0.12s ease, background-color 0.25s ease'
            }}
          />
        ))}
        <span className="ms-2 fw-semibold" style={{ fontSize: '0.72rem', color: isSpeaking ? '#FBBF24' : isListening ? '#34D399' : '#94A3B8' }}>
          {isPaused ? 'Paused' : isSpeaking ? 'Asking Question' : isListening ? 'Capturing Your Answer' : 'Ready'}
        </span>
      </div>
    </div>
  );
}
