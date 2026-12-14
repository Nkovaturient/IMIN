'use client';

/**
 * A real balance, not a chart. The beam tips toward whichever side carries more
 * weight in the document: what it gives versus what it withholds. It is wired to
 * CSS transitions rather than JS, so `prefers-reduced-motion` disables it for
 * free and it never runs a rAF loop while you read.
 */
export function BalanceScale({
  gives,
  withholds,
  costs,
}: {
  gives: number;
  withholds: number;
  costs: number;
}) {
  const total = Math.max(gives + withholds, 1);
  const tilt = Math.max(-16, Math.min(16, ((withholds - gives) / total) * 26));

  const cx = 150;
  const cy = 64;
  const half = 84;
  const rad = (tilt * Math.PI) / 180;
  const dx = half * (1 - Math.cos(rad));
  const dy = half * Math.sin(rad);

  const transition = 'transform 640ms var(--ease-out)';

  return (
    <figure className="m-0">
      <svg viewBox="0 0 300 208" role="presentation" aria-hidden="true" className="w-full">
        <defs>
          <linearGradient id="beam-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--card)" />
            <stop offset="45%" stopColor="var(--ink-mute)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.65" />
          </linearGradient>
          <radialGradient id="scale-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--scene-shadow)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--scene-shadow)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="150" cy="192" rx="96" ry="12" fill="url(#scale-shadow)" />

        {/* column + base */}
        <rect x="145" y={cy} width="10" height="118" rx="5" fill="url(#beam-metal)" />
        <ellipse cx="150" cy="186" rx="46" ry="9" fill="var(--ink)" opacity="0.35" />
        <ellipse cx="150" cy="183" rx="46" ry="9" fill="var(--clay-deep)" />

        {/* beam */}
        <rect
          x={cx - half}
          y={cy - 3}
          width={half * 2}
          height="6"
          rx="3"
          fill="url(#beam-metal)"
          style={{
            transform: `rotate(${tilt}deg)`,
            transformOrigin: `${cx}px ${cy}px`,
            transformBox: 'view-box',
            transition,
          }}
        />
        <circle cx={cx} cy={cy} r="11" fill="var(--ink)" opacity="0.25" />
        <circle cx={cx} cy={cy} r="8" fill="var(--ink-mute)" />
        <circle cx={cx - 2} cy={cy - 2} r="3" fill="var(--card)" opacity="0.8" />

        {/* left pan — what it gives */}
        <g
          style={{
            transform: `translate(${dx}px, ${-dy}px)`,
            transition,
          }}
        >
          <line x1={cx - half - 26} y1={cy} x2={cx - half} y2={cy + 42} stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.5" />
          <line x1={cx - half + 26} y1={cy} x2={cx - half} y2={cy + 42} stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.5" />
          <ellipse cx={cx - half} cy={cy + 44} rx="36" ry="9" fill="var(--covered-bg)" stroke="var(--covered-edge)" />
          <text x={cx - half} y={cy + 47.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--covered-ink)">
            {gives}
          </text>
        </g>

        {/* right pan — what it withholds */}
        <g
          style={{
            transform: `translate(${-dx}px, ${dy}px)`,
            transition,
          }}
        >
          <line x1={cx + half - 26} y1={cy} x2={cx + half} y2={cy + 42} stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.5" />
          <line x1={cx + half + 26} y1={cy} x2={cx + half} y2={cy + 42} stroke="var(--ink-mute)" strokeWidth="1.5" opacity="0.5" />
          <ellipse cx={cx + half} cy={cy + 44} rx="36" ry="9" fill="var(--excluded-bg)" stroke="var(--excluded-edge)" />
          <text x={cx + half} y={cy + 47.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--excluded-ink)">
            {withholds}
          </text>
        </g>
      </svg>

      <figcaption className="mt-1 flex items-center justify-between text-[11px] text-ink-mute">
        <span>gives {gives}</span>
        <span>{costs > 0 ? `${costs} cost lines` : 'no cost lines'}</span>
        <span>withholds {withholds}</span>
      </figcaption>
    </figure>
  );
}
