import React from 'react';

/**
 * Custom decorative SVG artwork for DeCorea footer:
 * Celestial line-art arches, crescent moon, fine stars, and scrolled clouds
 * drawn in burnished antique brass (#C8A878) on Prussian Midnight Navy (#1E2B3A).
 */
export const DeCoreaFooterArt: React.FC = () => (
  <div className="relative w-full overflow-hidden pointer-events-none select-none mt-4">
    <svg
      viewBox="0 0 1440 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto min-h-[96px] block opacity-85"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {/* Subtle architectural horizon lines */}
      <line x1="0" y1="196" x2="1440" y2="196" stroke="#C8A878" strokeOpacity="0.28" strokeWidth="0.75" />
      <line x1="0" y1="184" x2="1440" y2="184" stroke="#C8A878" strokeOpacity="0.16" strokeWidth="0.6" strokeDasharray="3 6" />

      {/* Central radiant star & fine rays */}
      <g stroke="#C8A878" strokeWidth="0.85" strokeOpacity="0.75">
        <path d="M720 42 L724 72 L754 76 L724 80 L720 110 L716 80 L686 76 L716 72 Z" fill="#C8A878" fillOpacity="0.18" />
        <line x1="720" y1="22" x2="720" y2="38" />
        <line x1="720" y1="114" x2="720" y2="132" />
        <line x1="666" y1="76" x2="682" y2="76" />
        <line x1="758" y1="76" x2="774" y2="76" />
        <line x1="690" y1="46" x2="703" y2="59" strokeOpacity="0.5" />
        <line x1="750" y1="46" x2="737" y2="59" strokeOpacity="0.5" />
        <line x1="690" y1="106" x2="703" y2="93" strokeOpacity="0.5" />
        <line x1="750" y1="106" x2="737" y2="93" strokeOpacity="0.5" />
      </g>

      {/* Ornate concentric celestial moon / medallion on left */}
      <g transform="translate(360 95)" stroke="#C8A878" strokeWidth="0.8">
        <circle cx="0" cy="0" r="30" fill="#C8A878" fillOpacity="0.10" strokeOpacity="0.7" />
        <circle cx="0" cy="0" r="24" strokeOpacity="0.45" strokeDasharray="2 3" />
        <path d="M-8 -18 A20 20 0 1 0 -8 18 A14 14 0 1 1 -8 -18 Z" fill="#C8A878" fillOpacity="0.22" strokeOpacity="0.8" />
      </g>

      {/* Secondary celestial globe on right */}
      <g transform="translate(1080 100)" stroke="#C8A878" strokeWidth="0.8">
        <circle cx="0" cy="0" r="26" fill="#C8A878" fillOpacity="0.08" strokeOpacity="0.65" />
        <circle cx="0" cy="0" r="18" strokeOpacity="0.4" />
        <ellipse cx="0" cy="0" rx="26" ry="9" strokeOpacity="0.45" />
        <line x1="0" y1="-26" x2="0" y2="26" strokeOpacity="0.35" />
      </g>

      {/* Scattered fine stars */}
      {[
        [120, 48], [210, 82], [295, 36], [470, 52], [560, 88], [625, 34],
        [815, 40], [885, 92], [970, 44], [1165, 58], [1255, 86], [1345, 38],
      ].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`} fill="#D4BA92" fillOpacity="0.75">
          <path d="M0 -6 L1.3 -1.3 L6 0 L1.3 1.3 L0 6 L-1.3 1.3 L-6 0 L-1.3 -1.3 Z" />
        </g>
      ))}

      {/* Repeating Architectural Scalloped Cloud / Wave Arches along bottom */}
      <g stroke="#C8A878" strokeWidth="0.95" fill="#253447" fillOpacity="0.55">
        <path d="M-20 210 C-20 158 30 132 76 144 C98 112 150 104 188 128 C218 114 260 124 274 156 C306 150 338 168 342 210 Z" />
        <path d="M-20 210 C-20 174 28 152 72 162 C98 136 146 130 182 148 C212 136 250 146 262 172 C292 168 318 184 322 210 Z" fill="none" strokeOpacity="0.55" />

        <path d="M260 210 C268 150 326 118 378 138 C412 102 478 96 518 130 C556 112 606 130 622 168 C658 164 690 182 696 210 Z" />
        <path d="M286 210 C294 166 340 140 384 156 C418 126 472 122 508 148 C544 134 584 150 598 180 C628 178 654 192 660 210 Z" fill="none" strokeOpacity="0.5" />

        <path d="M590 210 C600 162 652 134 700 148 C714 130 726 130 740 148 C788 134 840 162 850 210 Z" />
        <path d="M622 210 C630 176 668 156 704 166 C714 152 726 152 736 166 C772 156 810 176 818 210 Z" fill="none" strokeOpacity="0.5" />

        <path d="M744 210 C750 182 782 164 818 168 C834 130 884 112 922 130 C962 96 1028 102 1062 138 C1114 118 1172 150 1180 210 Z" />
        <path d="M780 210 C786 192 812 178 842 180 C856 150 896 134 932 148 C968 122 1022 126 1056 156 C1100 140 1146 166 1154 210 Z" fill="none" strokeOpacity="0.5" />

        <path d="M1098 210 C1102 168 1134 150 1166 156 C1180 124 1222 114 1252 128 C1290 104 1342 112 1364 144 C1410 132 1460 158 1460 210 Z" />
        <path d="M1118 210 C1122 184 1148 168 1178 172 C1190 146 1228 136 1258 148 C1294 130 1342 136 1368 162 C1412 152 1460 174 1460 210 Z" fill="none" strokeOpacity="0.55" />
      </g>

      {/* Delicate brass spiral accents inside clouds */}
      <g stroke="#D4BA92" strokeWidth="0.7" fill="none" strokeOpacity="0.55">
        <path d="M132 166 C132 154 148 152 152 162 C156 172 142 178 136 172" />
        <path d="M448 160 C448 148 466 146 470 156 C474 166 458 172 452 166" />
        <path d="M712 178 C712 168 728 168 728 178" />
        <path d="M970 160 C970 148 988 146 992 156 C996 166 980 172 974 166" />
        <path d="M1288 166 C1288 154 1304 152 1308 162 C1312 172 1298 178 1292 172" />
      </g>
    </svg>
  </div>
);
