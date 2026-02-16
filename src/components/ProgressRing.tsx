import { motion } from 'framer-motion';
import { useId } from 'react';
import type { FC } from 'react';

const clamp = (value: number): number => Math.min(100, Math.max(0, value));

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
}

const ProgressRing: FC<ProgressRingProps> = ({ progress, size = 120, strokeWidth = 10 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedProgress = clamp(progress);
  const offset = circumference - (normalizedProgress / 100) * circumference;
  const gradientId = useId();

  return (
    <svg width={size} height={size} className="drop-shadow-sm">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#e2e8f0"
        strokeWidth={strokeWidth}
        fill="transparent"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${gradientId})`}
        strokeWidth={strokeWidth}
        fill="transparent"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        initial={false}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
      />
    </svg>
  );
};

export default ProgressRing;
