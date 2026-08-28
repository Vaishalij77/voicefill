import React from 'react';

interface WaveformVisualizerProps {
  isListening: boolean;
  barCount?: number;
  className?: string;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  isListening,
  barCount = 18,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-center gap-1 h-8 px-2 ${className}`} aria-hidden="true">
      {Array.from({ length: barCount }).map((_, i) => {
        const heights = [6, 14, 22, 28, 18, 10, 24, 16, 26, 30, 20, 12, 22, 14, 8, 20, 16, 10];
        const height = heights[i % heights.length];
        const animDelay = (i * 0.08).toFixed(2);

        return (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-300 ${
              isListening
                ? 'bg-gradient-to-t from-indigo-500 to-cyan-400 opacity-90'
                : 'bg-slate-700/60 h-1.5 opacity-40'
            }`}
            style={{
              height: isListening ? `${height}px` : '4px',
              animation: isListening ? `wave-bar 0.9s ease-in-out infinite alternate ${animDelay}s` : 'none',
            }}
          />
        );
      })}
    </div>
  );
};
