'use client';

import React from 'react';

export type CadenceMarkVariant = 'default' | 'inverted' | 'monochrome' | 'badge';

interface CadenceMarkProps {
  size?: number;
  variant?: CadenceMarkVariant;
  showGrid?: boolean;
  className?: string;
}

export function getCadenceSvgMarkup(variant: CadenceMarkVariant = 'default'): string {
  if (variant === 'badge') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="128" height="128" fill="none">
  <rect width="36" height="36" rx="9" fill="#0F172A"/>
  <g transform="translate(1.2 1.2) scale(0.9333)">
    <path d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68" stroke="#3B82F6" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="29.08" cy="26.53" r="2.1" fill="#FFFFFF"/>
  </g>
</svg>`;
  }

  const primary = variant === 'inverted' ? '#FFFFFF' : '#0F172A';
  const accent =
    variant === 'inverted' ? '#60A5FA' : variant === 'monochrome' ? '#0F172A' : '#2563EB';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="128" height="128" fill="none">
  <path d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77" stroke="${primary}" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68" stroke="${accent}" stroke-width="4.2" stroke-linecap="round"/>
  <circle cx="29.08" cy="26.53" r="2.1" fill="${primary}"/>
</svg>`;
}

export function CadenceMark({
  size = 28,
  variant = 'default',
  showGrid = false,
  className = '',
}: CadenceMarkProps) {
  const isBadge = variant === 'badge';
  const isInverted = variant === 'inverted';
  const isMono = variant === 'monochrome';

  const primaryStroke = isBadge || isInverted ? '#FFFFFF' : '#0F172A';
  const accentStroke = isBadge
    ? '#3B82F6'
    : isInverted
      ? '#60A5FA'
      : isMono
        ? '#0F172A'
        : '#2563EB';
  const gridColor = isBadge || isInverted ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)';
  const guideAccent = isBadge || isInverted ? 'rgba(96,165,250,0.35)' : 'rgba(37,99,235,0.28)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {isBadge && <rect width="36" height="36" rx="9" fill="#0F172A" />}

      {showGrid && !isBadge && (
        <g>
          <rect
            x="0.5"
            y="0.5"
            width="35"
            height="35"
            rx="4"
            stroke={gridColor}
            strokeWidth="0.5"
          />
          <line x1="19.6" y1="0" x2="19.6" y2="36" stroke={gridColor} strokeWidth="0.5" strokeDasharray="1.5 1.5" />
          <line x1="0" y1="18" x2="36" y2="18" stroke={gridColor} strokeWidth="0.5" strokeDasharray="1.5 1.5" />
          <line x1="29.08" y1="3" x2="29.08" y2="33" stroke={guideAccent} strokeWidth="0.6" strokeDasharray="1.5 1.5" />
          <circle cx="19.6" cy="18" r="14.85" stroke={gridColor} strokeWidth="0.5" />
          <circle cx="19.6" cy="18" r="10.65" stroke={gridColor} strokeWidth="0.5" />
          <circle cx="19.6" cy="18" r="9.1" stroke={guideAccent} strokeWidth="0.5" />
          <circle cx="19.6" cy="18" r="4.9" stroke={guideAccent} strokeWidth="0.5" />
        </g>
      )}

      <g transform={isBadge ? 'translate(1.8 1.8) scale(0.9)' : undefined}>
        <path
          d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77"
          stroke={primaryStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68"
          stroke={accentStroke}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="29.08" cy="26.53" r="2.1" fill={primaryStroke} />
      </g>
    </svg>
  );
}

interface CadenceLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'inverted';
  className?: string;
}

export function CadenceLogo({
  size = 'md',
  variant = 'default',
  className = '',
}: CadenceLogoProps) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 32 : 25;
  const textClass =
    size === 'sm'
      ? 'text-[16px]'
      : size === 'lg'
        ? 'text-[22px]'
        : 'text-[18px]';
  const colorClass = variant === 'inverted' ? 'text-white' : 'text-slate-950';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <CadenceMark size={iconSize} variant={variant} />
      <span
        className={`font-display font-bold tracking-[-0.035em] leading-none ${textClass} ${colorClass}`}
      >
        Cadence
      </span>
    </span>
  );
}
