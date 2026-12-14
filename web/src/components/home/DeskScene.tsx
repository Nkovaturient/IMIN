import { ParallaxScope } from '@/components/home/ParallaxScope';

/**
 * The hero object: a policy folder with the schedule pulled out, and a lens
 * enlarging one clause. That is the product in one picture — the document you
 * hold, plus legibility.
 *
 * Server-rendered inline SVG: no image request, no canvas, no hydration cost.
 * All three depth planes are plain CSS transforms over --px/--py, and there are
 * deliberately NO SVG filters — soft shadows are radial-gradient ellipses, so
 * moving a plane never re-rasterises a blur.
 */
export function DeskScene({ className }: { className?: string }) {
  return (
    <ParallaxScope className={className}>
      <svg
        viewBox="330 250 596 456"
        role="presentation"
        aria-hidden="true"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <radialGradient id="desk-pool" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="var(--brand-tint)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--brand-tint)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="desk-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--scene-shadow)" stopOpacity="0.9" />
            <stop offset="65%" stopColor="var(--scene-shadow)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--scene-shadow)" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="desk-folder" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0%" stopColor="var(--folder-a)" />
            <stop offset="55%" stopColor="var(--folder-b)" />
            <stop offset="100%" stopColor="var(--folder-edge)" />
          </linearGradient>

          <linearGradient id="desk-sheet" x1="0.1" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="var(--card)" />
            <stop offset="100%" stopColor="var(--paper-deep)" />
          </linearGradient>

          <linearGradient id="desk-lens-glass" x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="var(--card)" stopOpacity="0.62" />
            <stop offset="45%" stopColor="var(--card)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--brand-tint)" stopOpacity="0.34" />
          </linearGradient>

          <linearGradient id="desk-lens-rim" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="var(--ink-mute)" stopOpacity="0.85" />
            <stop offset="35%" stopColor="var(--ink)" stopOpacity="0.35" />
            <stop offset="62%" stopColor="var(--card)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id="desk-handle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--ink-mute)" stopOpacity="0.5" />
            <stop offset="35%" stopColor="var(--card)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--ink-mute)" stopOpacity="0.55" />
          </linearGradient>

          <clipPath id="desk-lens-clip">
            <circle cx="666" cy="452" r="112" />
          </clipPath>
        </defs>

        {/* ---------- depth 1: light pool ---------- */}
        <g className="depth-back">
          <ellipse cx="630" cy="356" rx="520" ry="300" fill="url(#desk-pool)" />
        </g>

        {/* ---------- depth 2: folder + cast shadows ---------- */}
        <g className="depth-mid">
          <ellipse cx="636" cy="636" rx="292" ry="42" fill="url(#desk-shadow)" opacity="0.85" />

          <g transform="rotate(-3.5 620 470)">
            {/* tab */}
            <rect x="366" y="296" width="176" height="52" rx="15" fill="var(--folder-a)" />
            <rect x="390" y="316" width="104" height="9" rx="4.5" fill="var(--ink)" opacity="0.16" />
            {/* body */}
            <rect x="350" y="336" width="548" height="276" rx="19" fill="url(#desk-folder)" />
            <rect
              x="350"
              y="336"
              width="548"
              height="276"
              rx="19"
              fill="none"
              stroke="var(--folder-edge)"
              strokeOpacity="0.55"
            />
            {/* paper edge stacked inside */}
            <rect x="372" y="352" width="504" height="240" rx="10" fill="var(--card)" opacity="0.5" />
          </g>
        </g>

        {/* ---------- depth 3: the schedule + the lens ---------- */}
        <g className="depth-front">
          <g transform="rotate(-1.4 607 448)">
            <ellipse cx="612" cy="616" rx="242" ry="24" fill="url(#desk-shadow)" opacity="0.7" />

            {/* the schedule itself */}
            <rect
              x="372"
              y="296"
              width="470"
              height="300"
              rx="10"
              fill="url(#desk-sheet)"
              stroke="var(--hairline-strong)"
            />
            <rect x="400" y="326" width="168" height="13" rx="6.5" fill="var(--ink)" opacity="0.5" />
            <rect x="400" y="350" width="104" height="8" rx="4" fill="var(--ink-mute)" opacity="0.45" />
            <rect x="400" y="376" width="414" height="1.5" fill="var(--hairline-strong)" />

            <rect x="400" y="396" width="414" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />
            <rect x="400" y="420" width="360" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />
            {/* the clause under the lens */}
            <rect
              x="396"
              y="438"
              width="268"
              height="28"
              rx="7"
              fill="var(--brand-tint)"
              stroke="var(--brand)"
              strokeOpacity="0.35"
            />
            <rect x="400" y="492" width="414" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />
            <rect x="400" y="516" width="300" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />
            <rect x="400" y="540" width="372" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />
            <rect x="400" y="564" width="216" height="9" rx="4.5" fill="var(--ink)" opacity="0.11" />

            {/* stamp on the document — kept clear of the lens so the two
                objects don't collide */}
            <g opacity="0.55">
              <circle
                cx="800"
                cy="558"
                r="30"
                fill="none"
                stroke="var(--brand)"
                strokeWidth="2.5"
                strokeDasharray="4 6"
              />
              <circle cx="800" cy="558" r="19" fill="var(--brand)" opacity="0.12" />
              <path
                d="M792 558l5 6 12 -13"
                fill="none"
                stroke="var(--brand)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* magnifier */}
          <ellipse cx="700" cy="600" rx="112" ry="18" fill="url(#desk-shadow)" opacity="0.75" />

          <g transform="rotate(38 666 452)">
            <rect x="651" y="540" width="30" height="134" rx="15" fill="url(#desk-handle)" />
            <rect x="657" y="548" width="7" height="112" rx="3.5" fill="var(--card)" opacity="0.55" />
          </g>

          {/* magnified contents, clipped to the lens */}
          <g clipPath="url(#desk-lens-clip)">
            <rect x="430" y="380" width="470" height="240" fill="var(--card)" opacity="0.55" />

            <rect x="470" y="404" width="300" height="13" rx="6.5" fill="var(--ink)" opacity="0.22" />
            <rect x="470" y="428" width="220" height="10" rx="5" fill="var(--ink)" opacity="0.16" />

            <rect
              x="466"
              y="452"
              width="392"
              height="46"
              rx="11"
              fill="var(--brand-tint)"
              stroke="var(--brand)"
              strokeOpacity="0.55"
              strokeWidth="2"
            />
            <rect x="482" y="466" width="286" height="8" rx="4" fill="var(--brand-deep)" opacity="0.55" />
            <rect x="482" y="480" width="196" height="8" rx="4" fill="var(--brand-deep)" opacity="0.4" />
            <circle cx="822" cy="475" r="15" fill="var(--covered)" />
            <path
              d="M815 475l5 6 11 -12"
              fill="none"
              stroke="var(--card)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <rect x="470" y="512" width="360" height="11" rx="5.5" fill="var(--ink)" opacity="0.18" />
            <rect x="470" y="534" width="264" height="11" rx="5.5" fill="var(--ink)" opacity="0.14" />
            <rect x="470" y="556" width="322" height="11" rx="5.5" fill="var(--ink)" opacity="0.14" />
          </g>

          {/* glass, rim, specular */}
          <circle cx="666" cy="452" r="112" fill="url(#desk-lens-glass)" />
          <circle
            cx="666"
            cy="452"
            r="112"
            fill="none"
            stroke="url(#desk-lens-rim)"
            strokeWidth="10"
          />
          <circle
            cx="666"
            cy="452"
            r="117"
            fill="none"
            stroke="var(--hairline-strong)"
            strokeWidth="1.5"
          />
          <circle
            cx="666"
            cy="452"
            r="105"
            fill="none"
            stroke="var(--card)"
            strokeOpacity="0.7"
            strokeWidth="2"
          />
          <ellipse
            cx="626"
            cy="404"
            rx="52"
            ry="30"
            fill="var(--card)"
            opacity="0.5"
            transform="rotate(-28 626 404)"
          />
          <ellipse cx="700" cy="500" rx="40" ry="16" fill="var(--brand)" opacity="0.08" />
        </g>
      </svg>
    </ParallaxScope>
  );
}
