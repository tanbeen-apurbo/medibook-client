// A friendly, hand-drawn style doctor illustration used in the hero.
// Pure inline SVG: no external image can break, and it scales perfectly.
export function DoctorIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 520 560"
      role="img"
      aria-label="Illustration of a friendly MediBook doctor"
      className={className}
    >
      <defs>
        <linearGradient id="mb-orb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDCB23" />
          <stop offset="55%" stopColor="#ECA611" />
          <stop offset="100%" stopColor="#CC8C05" />
        </linearGradient>
        <linearGradient id="mb-skin" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#FAD3AE" />
          <stop offset="100%" stopColor="#E9AE82" />
        </linearGradient>
        <linearGradient id="mb-coat" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFF4D6" />
        </linearGradient>
        <linearGradient id="mb-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2616" />
          <stop offset="100%" stopColor="#1D120A" />
        </linearGradient>
        <linearGradient id="mb-shirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF36A" />
          <stop offset="100%" stopColor="#FDCB23" />
        </linearGradient>
        <radialGradient id="mb-glow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FDCB23" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft glow + main golden orb */}
      <circle cx="260" cy="270" r="250" fill="url(#mb-glow)" />
      <circle cx="260" cy="278" r="204" fill="url(#mb-orb)" opacity="0.95" />
      <circle
        cx="260"
        cy="278"
        r="226"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeDasharray="3 12"
        strokeLinecap="round"
      />

      {/* decorative plus signs */}
      <g fill="#FFFFFF" opacity="0.5">
        <path d="M64 128h10v10h10v10H74v10H64v-10H54v-10h10z" />
        <path d="M438 92h8v8h8v8h-8v8h-8v-8h-8v-8h8z" />
        <path d="M430 360h7v7h7v7h-7v7h-7v-7h-7v-7h7z" />
        <circle cx="80" cy="392" r="5" />
        <circle cx="462" cy="214" r="4" />
      </g>

      {/* shadow under the doctor */}
      <ellipse cx="260" cy="546" rx="176" ry="16" fill="#7A5200" opacity="0.16" />

      {/* hair behind the head */}
      <circle cx="260" cy="142" r="44" fill="url(#mb-hair)" />
      <path
        d="M172 296 C158 232 174 162 232 138 C270 122 318 130 342 164 C360 190 362 236 350 300 C344 262 334 232 316 212 C286 228 244 228 208 208 C190 230 178 260 172 296 Z"
        fill="url(#mb-hair)"
      />

      {/* coat / shoulders */}
      <path
        d="M84 560 C84 456 150 394 260 394 C370 394 436 456 436 560 Z"
        fill="url(#mb-coat)"
        stroke="#EEDDB4"
        strokeWidth="3"
      />

      {/* neck */}
      <path
        d="M231 322 H289 V384 C289 402 271 412 260 412 C249 412 231 402 231 384 Z"
        fill="#E9AE82"
      />
      <path d="M231 348 C244 366 276 366 289 348 V330 H231 Z" fill="#D9986D" opacity="0.5" />

      {/* shirt collar */}
      <path d="M206 396 L260 470 L314 396 L292 388 L260 428 L228 388 Z" fill="url(#mb-shirt)" />

      {/* coat lapels */}
      <path
        d="M206 396 L260 470 L240 512 L176 430 C188 414 197 404 206 396 Z"
        fill="#FFF9E8"
        stroke="#EEDDB4"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M314 396 L260 470 L280 512 L344 430 C332 414 323 404 314 396 Z"
        fill="#FFF9E8"
        stroke="#EEDDB4"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* coat buttons */}
      <circle cx="266" cy="516" r="5" fill="#E0C48A" />
      <circle cx="284" cy="546" r="5" fill="#E0C48A" />

      {/* pocket + pen */}
      <path
        d="M340 506 H398 V548 C398 552 395 555 391 555 H347 C343 555 340 552 340 548 Z"
        fill="#FFFFFF"
        stroke="#EEDDB4"
        strokeWidth="3"
      />
      <path d="M352 516 V492" stroke="#CC8C05" strokeWidth="5" strokeLinecap="round" />
      <path d="M352 488 V496" stroke="#1F1707" strokeWidth="5" strokeLinecap="round" />

      {/* id badge */}
      <rect x="126" y="452" width="58" height="44" rx="9" fill="#FFFFFF" stroke="#E5D3A6" strokeWidth="3" />
      <circle cx="142" cy="468" r="6" fill="#FDCB23" />
      <path d="M152 465 H174 M152 475 H170 M136 486 H174" stroke="#CC8C05" strokeWidth="3.5" strokeLinecap="round" />

      {/* ears */}
      <ellipse cx="178" cy="272" rx="13" ry="19" fill="#E9AE82" />
      <ellipse cx="342" cy="272" rx="13" ry="19" fill="#E9AE82" />
      <path d="M174 268 C178 264 182 266 183 272" stroke="#C98A60" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M346 268 C342 264 338 266 337 272" stroke="#C98A60" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* face */}
      <path
        d="M178 262 C172 194 208 150 260 150 C314 150 350 198 342 264 C338 324 308 370 260 370 C212 370 182 324 178 262 Z"
        fill="url(#mb-skin)"
      />

      {/* fringe */}
      <path
        d="M178 262 C172 196 206 154 260 154 C302 154 332 178 342 220 C330 206 314 198 296 196 C280 214 246 222 218 210 C200 222 186 240 178 262 Z"
        fill="url(#mb-hair)"
      />

      {/* eyebrows */}
      <path d="M210 252 C222 244 236 243 248 249" stroke="#3B2616" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M272 249 C284 243 298 244 310 252" stroke="#3B2616" strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* eyes */}
      <ellipse cx="228" cy="272" rx="7" ry="8" fill="#24170C" />
      <ellipse cx="292" cy="272" rx="7" ry="8" fill="#24170C" />
      <circle cx="226" cy="269" r="2.4" fill="#FFFFFF" />
      <circle cx="290" cy="269" r="2.4" fill="#FFFFFF" />

      {/* blush */}
      <ellipse cx="206" cy="298" rx="13" ry="7" fill="#F0957A" opacity="0.45" />
      <ellipse cx="314" cy="298" rx="13" ry="7" fill="#F0957A" opacity="0.45" />

      {/* nose */}
      <path d="M260 280 C257 292 254 298 262 301" stroke="#CC8A60" strokeWidth="3.5" strokeLinecap="round" fill="none" />

      {/* smile */}
      <path d="M234 320 C248 334 272 334 286 320" stroke="#A4523A" strokeWidth="5.5" strokeLinecap="round" fill="none" />

      {/* stethoscope */}
      <path
        d="M212 404 C204 462 222 506 262 506 C292 506 310 490 318 474"
        stroke="#CC8C05"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M312 404 C322 432 326 448 330 464"
        stroke="#CC8C05"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M212 404 C204 462 222 506 262 506 C292 506 310 490 318 474"
        stroke="#FDCB23"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />
      <circle cx="336" cy="478" r="20" fill="#FDCB23" stroke="#1F1707" strokeWidth="6" />
      <circle cx="336" cy="478" r="8" fill="#FFF7C2" />

      {/* small floating leaf/cross accents */}
      <g fill="#CC8C05" opacity="0.9">
        <path d="M108 312 C132 300 150 306 158 320 C138 328 120 324 108 312 Z" />
        <path d="M108 312 C118 296 134 292 148 296" stroke="#CC8C05" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
