import { useId } from 'react';
import { cx } from './ui';

interface FilmStillProps {
  quality?: 'before' | 'after';
  className?: string;
}

/**
 * An original, hand-drawn "frame" from the mock 1988 wedding film.
 * It is intentionally a stylised illustration, not real footage.
 */
export function FilmStill({ quality = 'after', className }: FilmStillProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const before = quality === 'before';

  const g = (name: string) => `${id}-${name}`;

  return (
    <svg
      viewBox="0 0 640 480"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Vintage family film still"
      className={cx(
        'block h-full w-full',
        before
          ? 'scale-[1.015] blur-[1.8px] brightness-[0.88] contrast-[0.8] saturate-[0.72] sepia-[0.28]'
          : 'brightness-[1.02] contrast-[1.02] saturate-[1.05]',
        className,
      )}
    >
      <defs>
        <linearGradient id={g('wall')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6D462B" />
          <stop offset="0.56" stopColor="#4A2D1C" />
          <stop offset="1" stopColor="#2C1A10" />
        </linearGradient>
        <linearGradient id={g('floor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2C1A" />
          <stop offset="1" stopColor="#1A0E09" />
        </linearGradient>
        <linearGradient id={g('window')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF0C2" />
          <stop offset="0.6" stopColor="#EAC180" />
          <stop offset="1" stopColor="#C99053" />
        </linearGradient>
        <radialGradient id={g('lampGlow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD994" stopOpacity="0.65" />
          <stop offset="1" stopColor="#FFD994" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={g('vignette')} cx="0.5" cy="0.44" r="0.74">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.72" />
        </radialGradient>
        <filter id={g('grain')} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed="7"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      <rect width="640" height="480" fill={`url(#${g('wall')})`} />

      {/* wall panels */}
      <rect x="0" y="318" width="640" height="30" fill="#23130C" opacity="0.75" />
      <line x1="0" y1="318" x2="640" y2="318" stroke="#8F633D" strokeOpacity="0.35" strokeWidth="2" />
      <rect x="0" y="348" width="640" height="132" fill={`url(#${g('floor')})`} />
      <g stroke="#7D5535" strokeOpacity="0.2" strokeWidth="1.5">
        <line x1="0" y1="386" x2="640" y2="386" />
        <line x1="0" y1="430" x2="640" y2="430" />
        <line x1="120" y1="348" x2="46" y2="480" />
        <line x1="260" y1="348" x2="232" y2="480" />
        <line x1="420" y1="348" x2="448" y2="480" />
        <line x1="570" y1="348" x2="620" y2="480" />
      </g>

      {/* window */}
      <rect x="420" y="64" width="158" height="204" rx="4" fill="#2A170E" />
      <rect x="431" y="75" width="136" height="182" fill={`url(#${g('window')})`} />
      <g fill="#2A170E">
        <rect x="495" y="75" width="7" height="182" />
        <rect x="431" y="162" width="136" height="6" />
      </g>
      <path d="M412 58 H430 V266 H412 Z" fill="#7A3E2B" opacity="0.9" />
      <path d="M570 58 H588 V266 H570 Z" fill="#7A3E2B" opacity="0.9" />
      <path d="M588 58 L640 98 V266 H588 Z" fill="#3B2115" />
      <rect x="588" y="58" width="52" height="208" fill="#3D2417" />
      <path d="M640 266 H588 V58 L640 90 Z" fill="#2F1A10" />

      {/* warm light beam */}
      <polygon points="431,75 567,75 567,257 572,438 208,438 385,257" fill="#FFD488" opacity="0.085" />
      <polygon points="431,75 495,75 330,430 208,438" fill="#FFE3A8" opacity="0.055" />

      {/* framed picture on the left wall */}
      <rect x="62" y="86" width="128" height="96" fill="#2B170E" />
      <rect x="70" y="94" width="112" height="80" fill="#8D5F3B" stroke="#C18B55" strokeOpacity="0.55" strokeWidth="2" />
      <path d="M84 164 Q112 112 144 146 Q157 132 172 151 L172 166 H84 Z" fill="#4E3020" opacity="0.8" />
      <circle cx="144" cy="119" r="10" fill="#D8A96E" opacity="0.7" />

      {/* hanging lamp */}
      <line x1="106" y1="0" x2="106" y2="43" stroke="#1E100A" strokeWidth="3" />
      <circle cx="106" cy="90" r="68" fill={`url(#${g('lampGlow')})`} />
      <path d="M78 58 H134 L121 88 H91 Z" fill="#966335" />
      <ellipse cx="106" cy="88" rx="15" ry="7" fill="#FFD58B" />
      <path d="M78 58 Q106 72 134 58" fill="none" stroke="#BC8B55" strokeOpacity="0.45" strokeWidth="2" />

      {/* small table with flowers */}
      <ellipse cx="124" cy="455" rx="100" ry="12" fill="#000" opacity="0.25" />
      <rect x="36" y="345" width="202" height="11" rx="3" fill="#553620" />
      <rect x="36" y="356" width="202" height="6" fill="#2C190F" />
      <rect x="58" y="362" width="10" height="86" fill="#3D2416" />
      <rect x="202" y="362" width="10" height="86" fill="#3D2416" />
      <path d="M91 341 C88 322 92 309 104 303 C116 309 120 322 117 341 Z" fill="#98744A" />
      <path d="M96 308 Q78 286 83 271 Q102 278 105 302 Z" fill="#7B5531" />
      <path d="M109 304 Q134 280 139 265 Q115 272 105 298 Z" fill="#7B5531" />
      <circle cx="91" cy="270" r="10" fill="#C98272" />
      <circle cx="108" cy="262" r="11" fill="#DDA65E" />
      <circle cx="126" cy="270" r="9" fill="#B76F61" />
      <circle cx="104" cy="281" r="8" fill="#E4BE7C" />

      {/* little girl */}
      <ellipse cx="204" cy="452" rx="37" ry="7" fill="#000" opacity="0.35" />
      <rect x="191" y="418" width="9" height="34" fill="#C18D6D" />
      <rect x="210" y="418" width="9" height="34" fill="#C18D6D" />
      <ellipse cx="193" cy="454" rx="10" ry="5" fill="#2A140F" />
      <ellipse cx="218" cy="453" rx="10" ry="5" fill="#2A140F" />
      <circle cx="182" cy="297" r="11" fill="#29160F" />
      <circle cx="228" cy="296" r="11" fill="#29160F" />
      <path d="M176 330 Q204 310 232 330 L248 418 Q205 432 162 418 Z" fill="#B86F70" />
      <path d="M173 333 Q155 340 152 357 L165 360 Q168 347 182 342 Z" fill="#C98A83" />
      <path d="M235 333 Q253 340 256 357 L243 360 Q240 347 226 342 Z" fill="#C98A83" />
      <circle cx="185" cy="301" r="19" fill="#D6A17F" />
      <path d="M165 298 Q173 278 204 278 Q233 278 232 303 Q218 290 201 291 Q180 292 165 298 Z" fill="#2B170F" />
      <circle cx="188" cy="300" r="1.8" fill="#2B160E" />
      <circle cx="204" cy="300" r="1.8" fill="#2B160E" />
      <path d="M191 310 Q197 315 203 310" fill="none" stroke="#8D4C3F" strokeWidth="1.8" strokeLinecap="round" />

      {/* mother */}
      <ellipse cx="330" cy="458" rx="57" ry="9" fill="#000" opacity="0.38" />
      <path d="M266 374 H394 L382 446 H276 Z" fill="#4A2B2B" />
      <path d="M284 444 Q280 454 290 456 H298 V446 Z" fill="#1A0D0B" />
      <path d="M362 444 Q366 454 356 456 H348 V446 Z" fill="#1A0D0B" />
      <path d="M287 286 Q305 266 330 266 Q355 266 373 286 L381 359 L279 359 Z" fill="#E1CBA0" />
      <path d="M287 286 Q271 304 264 354 L280 357 Q283 315 299 298 Z" fill="#D4BC90" />
      <path d="M372 286 Q389 304 396 354 L380 357 Q377 315 362 298 Z" fill="#D4BC90" />
      <circle cx="266" cy="358" r="9" fill="#D5A07E" />
      <circle cx="394" cy="358" r="9" fill="#D5A07E" />
      <g fill="#A35F56" opacity="0.9">
        <circle cx="304" cy="308" r="3.2" />
        <circle cx="329" cy="295" r="2.8" />
        <circle cx="349" cy="321" r="3.3" />
        <circle cx="315" cy="335" r="2.5" />
        <circle cx="343" cy="346" r="2.8" />
        <circle cx="360" cy="300" r="2.4" />
        <circle cx="291" cy="328" r="2.5" />
        <circle cx="337" cy="315" r="2.1" />
        <circle cx="320" cy="286" r="2.2" />
      </g>
      <g fill="#6F8A61" opacity="0.85">
        <path d="M308 302 q5 5 10 0 q-5 -5 -10 0" />
        <path d="M350 333 q5 5 10 0 q-5 -5 -10 0" />
      </g>
      <path d="M321 282 H339 L343 293 Q330 303 317 293 Z" fill="#F0DEC2" />
      <rect x="324" y="253" width="15" height="19" rx="5" fill="#C28C6B" />
      <path d="M305 232 Q306 204 333 203 Q360 203 359 236 Q350 221 332 220 Q316 221 305 232 Z" fill="#2A160E" />
      <circle cx="358" cy="216" r="13" fill="#2A160E" />
      <circle cx="331" cy="237" r="26" fill="#D8A281" />
      <path d="M305 232 Q308 217 326 211 Q320 224 317 241 Z" fill="#2A160E" />
      <circle cx="319" cy="237" r="1.8" fill="#2C160E" />
      <circle cx="342" cy="237" r="1.8" fill="#2C160E" />
      <path d="M325 247 Q332 252 339 247" fill="none" stroke="#9A5144" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="309" cy="242" r="3.5" fill="#E7B8A6" opacity="0.5" />
      <circle cx="353" cy="242" r="3.5" fill="#E7B8A6" opacity="0.5" />

      {/* father */}
      <ellipse cx="469" cy="460" rx="55" ry="9" fill="#000" opacity="0.38" />
      <path d="M436 371 H503 L501 449 H476 L469 389 L462 449 H438 Z" fill="#242C31" />
      <path d="M447 447 H476 V455 H447 Z" fill="#130B09" />
      <path d="M462 447 H493 V455 H462 Z" fill="#130B09" />
      <path d="M430 281 Q443 260 469 260 Q495 260 509 281 L515 372 L424 372 Z" fill="#303C45" />
      <path d="M430 281 Q418 302 412 351 L427 356 Q430 316 439 297 Z" fill="#2A353E" />
      <path d="M509 281 Q523 302 529 351 L514 356 Q511 316 502 297 Z" fill="#2A353E" />
      <circle cx="417" cy="357" r="9" fill="#CE9677" />
      <circle cx="524" cy="357" r="9" fill="#CE9677" />
      <path d="M453 265 L469 305 L485 265 Z" fill="#D9C4A0" />
      <path d="M466 262 L469 283 L472 262 Z" fill="#694536" />
      <rect x="463" y="248" width="14" height="19" rx="5" fill="#BD8869" />
      <path d="M442 227 Q444 200 470 199 Q497 199 497 230 Q488 216 470 216 Q453 216 442 227 Z" fill="#25150F" />
      <circle cx="470" cy="231" r="25" fill="#D19B7C" />
      <path d="M444 225 Q446 205 470 202 Q490 201 496 219 Q483 213 467 216 Q456 219 444 225 Z" fill="#26150F" />
      <circle cx="459" cy="233" r="1.8" fill="#2B160E" />
      <circle cx="481" cy="233" r="1.8" fill="#2B160E" />
      <path d="M463 243 Q470 248 477 243" fill="none" stroke="#8D4C40" strokeWidth="1.8" strokeLinecap="round" />

      {/* soft table highlight / foreground vignette */}
      <rect x="36" y="345" width="202" height="2" fill="#E0AA6B" opacity="0.3" />
      <rect width="640" height="480" fill={`url(#${g('vignette')})`} />
      <rect
        width="640"
        height="480"
        filter={`url(#${g('grain')})`}
        opacity={before ? 0.2 : 0.1}
      />

      {before ? (
        <g fill="none" stroke="#FFE8BF" strokeLinecap="round">
          <path d="M522 0 L511 480" strokeOpacity="0.32" strokeWidth="1.4" />
          <path d="M80 167 L86 298" strokeOpacity="0.28" strokeWidth="1.1" />
          <path d="M596 196 L589 289" strokeOpacity="0.25" strokeWidth="1" />
          <path d="M162 0 L166 81" strokeOpacity="0.2" strokeWidth="1" />
          <circle cx="140" cy="246" r="2.2" fill="#FFE8BF" fillOpacity="0.5" stroke="none" />
          <circle cx="236" cy="116" r="1.6" fill="#FFE8BF" fillOpacity="0.55" stroke="none" />
          <circle cx="382" cy="330" r="1.4" fill="#FFE8BF" fillOpacity="0.45" stroke="none" />
          <circle cx="604" cy="320" r="2.3" fill="#FFE8BF" fillOpacity="0.45" stroke="none" />
          <circle cx="92" cy="418" r="1.8" fill="#FFE8BF" fillOpacity="0.35" stroke="none" />
          <path d="M0 462 Q104 476 206 468" strokeOpacity="0.13" strokeWidth="1.2" />
        </g>
      ) : null}
    </svg>
  );
}
