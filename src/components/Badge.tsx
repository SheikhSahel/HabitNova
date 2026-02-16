import type { FC } from 'react';

type BadgeTier = 'bronze' | 'silver' | 'gold';

interface BadgeStyles {
  [key in BadgeTier]: string;
}

interface BadgeLabels {
  [key in BadgeTier]: string;
}

const badgeStyles: BadgeStyles = {
  bronze: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200',
  silver: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  gold: 'bg-yellow-100 text-yellow-700 ring-1 ring-yellow-200',
};

const badgeLabels: BadgeLabels = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
};

interface BadgeProps {
  tier?: BadgeTier | null;
}

const Badge: FC<BadgeProps> = ({ tier }) => {
  if (!tier) {
    return null;
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyles[tier]}`}>
      {badgeLabels[tier]} Badge
    </span>
  );
};

export default Badge;
