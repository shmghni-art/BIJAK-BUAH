import type { FruitItem } from "../data/fruits";

interface Fruit3DSvgProps {
  fruit: FruitItem;
  className?: string;
}

/**
 * Bespoke 3D cartoon realistic vector studio artwork for all 38 Malaysian & ASEAN
 * fruits (plus zero-broken-image fallback for the 12 photorealistic 3D renders).
 * Each fruit has anatomically distinct shapes, multi-stop 3D shading, specular highlights,
 * cross-sections/seeds, leaves/stems, and soft warm studio contact shadows.
 */
export function Fruit3DSvg({ fruit, className = "" }: Fruit3DSvgProps) {
  const uid = `f3d-${fruit.id}`;

  const renderFruitBody = () => {
    switch (fruit.id) {
      // ==================== LANGSAT ====================
      case "langsat":
        return (
          <g>
            {/* Woody twig */}
            <path d="M58 24 Q64 38 62 56" stroke="#6B4423" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M60 32 Q74 22 85 26 Q76 38 62 38 Z" fill={`url(#${uid}-leaf)`} />
            {/* Cluster of oval golden-tan langsat */}
            {[
              { cx: 44, cy: 48, rx: 14, ry: 17, rot: -12 },
              { cx: 70, cy: 52, rx: 14, ry: 17, rot: 14 },
              { cx: 56, cy: 66, rx: 15, ry: 18, rot: 4 },
              { cx: 36, cy: 70, rx: 13, ry: 16, rot: -18 },
            ].map((b, i) => (
              <g key={i} transform={`rotate(${b.rot} ${b.cx} ${b.cy})`}>
                <ellipse cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={`url(#${uid}-skin)`} />
                <ellipse cx={b.cx - 4} cy={b.cy - 6} rx={4.5} ry={6.5} fill="#FFFDF5" opacity="0.45" />
                <circle cx={b.cx} cy={b.cy + b.ry - 2} r="1.6" fill="#7C5321" opacity="0.7" />
              </g>
            ))}
            {/* Peeled translucent pearl in front right */}
            <g transform="translate(80, 74)">
              <circle r="13" fill={`url(#${uid}-flesh)`} stroke="#E8DFC5" strokeWidth="1.2" />
              <path d="M0 -12 Q-2 0 0 12 M-11 -3 Q0 1 11 -3" stroke="#E5D9B8" strokeWidth="1" fill="none" opacity="0.8" />
              <ellipse cx="-4" cy="-4" rx="4" ry="2.5" fill="#FFFFFF" opacity="0.8" transform="rotate(-25 -4 -4)" />
            </g>
          </g>
        );

      // ==================== DUKU ====================
      case "duku":
        return (
          <g>
            <path d="M52 24 Q55 34 55 44" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="42" cy="56" r="20" fill={`url(#${uid}-skin)`} />
            <ellipse cx="35" cy="48" rx="6" ry="4" fill="#FFF9E6" opacity="0.42" transform="rotate(-25 35 48)" />
            <circle cx="70" cy="50" r="18" fill={`url(#${uid}-skin)`} />
            <ellipse cx="64" cy="43" rx="5" ry="3.5" fill="#FFF9E6" opacity="0.4" transform="rotate(-25 64 43)" />
            {/* Opened duku half showing 5 glossy translucent white cloves */}
            <g transform="translate(74, 75)">
              <circle r="17" fill="#C48F3F" />
              <circle r="14.5" fill="#F8F5EB" />
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-6.5"
                  rx="4.8"
                  ry="6.5"
                  fill={`url(#${uid}-flesh)`}
                  stroke="#E3D7BA"
                  strokeWidth="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="2" fill="#E3D7BA" />
            </g>
          </g>
        );

      // ==================== DOKONG ====================
      case "dokong":
        return (
          <g>
            <path d="M40 24 Q60 28 76 42" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M38 24 Q26 14 20 26 Q32 32 42 28 Z" fill={`url(#${uid}-leaf)`} />
            {/* Teardrop golden dokong cluster */}
            {[
              { x: 42, y: 50, s: 1.0 },
              { x: 66, y: 48, s: 0.95 },
              { x: 54, y: 69, s: 1.05 },
              { x: 80, y: 69, s: 0.92 },
            ].map((p, i) => (
              <g key={i} transform={`translate(${p.x}, ${p.y}) scale(${p.s})`}>
                <path
                  d="M0 -17 C12 -14 15 0 13 10 C11 17 5 20 0 20 C-5 20 -11 17 -13 10 C-15 0 -12 -14 0 -17 Z"
                  fill={`url(#${uid}-skin)`}
                />
                <ellipse cx="-4" cy="-5" rx="3.5" ry="6" fill="#FFFBEB" opacity="0.48" transform="rotate(-10 -4 -5)" />
                <circle cx="0" cy="-16" r="2.5" fill="#65A30D" />
              </g>
            ))}
          </g>
        );

      // ==================== PULASAN ====================
      case "pulasan":
        return (
          <g>
            {/* Whole pulasan with thick short blunt conical knobs (distinct from hairy rambutan!) */}
            <g transform="translate(46, 56)">
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                const x1 = Math.cos(a) * 20;
                const y1 = Math.sin(a) * 23;
                const x2 = Math.cos(a) * 27;
                const y2 = Math.sin(a) * 30;
                return (
                  <path
                    key={i}
                    d={`M${x1 - 3} ${y1} L${x2} ${y2} L${x1 + 3} ${y1} Z`}
                    fill="#881337"
                    stroke="#BE123C"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                );
              })}
              <ellipse rx="22" ry="25" fill={`url(#${uid}-skin)`} />
              {/* Thick blunt bumps on front */}
              {[
                [-10, -10], [0, -13], [10, -9],
                [-13, 1], [-3, -1], [8, 2],
                [-9, 11], [2, 12], [11, 10],
              ].map(([bx, by], i) => (
                <circle key={i} cx={bx} cy={by} r="3.6" fill="#E11D48" stroke="#881337" strokeWidth="1" />
              ))}
              <ellipse cx="-7" cy="-9" rx="5" ry="3" fill="#FDA4AF" opacity="0.4" transform="rotate(-30 -7 -9)" />
            </g>
            {/* Peeled juicy white pulasan beside it */}
            <g transform="translate(82, 71)">
              <path d="M-16 0 A16 16 0 0 0 16 0 L13 10 A15 15 0 0 1 -13 10 Z" fill="#9F1239" />
              <ellipse cx="0" cy="-2" rx="13" ry="14" fill={`url(#${uid}-flesh)`} />
              <ellipse cx="-4" cy="-7" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.85" transform="rotate(-25 -4 -7)" />
            </g>
          </g>
        );

      // ==================== CEMPEDAK ====================
      case "cempedak":
        return (
          <g>
            {/* Cylindrical olive-amber bumpy cempedak */}
            <g transform="translate(46, 56) rotate(-14)">
              <rect x="-2" y="-39" width="5" height="12" rx="2.5" fill="#78350F" />
              <rect x="-20" y="-29" width="40" height="60" rx="19" fill={`url(#${uid}-skin)`} />
              {/* Characteristic pebbled skin dots */}
              {[
                [-11, -18], [0, -20], [10, -17],
                [-13, -7], [-3, -8], [7, -6], [14, -7],
                [-12, 4], [-2, 3], [8, 5],
                [-10, 15], [0, 16], [10, 14],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="2.6" fill="#717322" opacity="0.6" />
              ))}
              <ellipse cx="-8" cy="-8" rx="5" ry="14" fill="#FEF08A" opacity="0.3" />
            </g>
            {/* Fragrant golden-orange cempedak ulas pods */}
            <g transform="translate(80, 74)">
              <ellipse cx="-5" cy="-4" rx="11" ry="14" fill="#F59E0B" transform="rotate(-18 -5 -4)" />
              <ellipse cx="-8" cy="-8" rx="3.5" ry="5" fill="#FEF3C7" opacity="0.65" transform="rotate(-18 -8 -8)" />
              <ellipse cx="7" cy="2" rx="10" ry="13" fill="#EA580C" transform="rotate(15 7 2)" />
              <ellipse cx="4" cy="-2" rx="3" ry="4.5" fill="#FFEDD5" opacity="0.6" transform="rotate(15 4 -2)" />
            </g>
          </g>
        );

      // ==================== NANGKA ====================
      case "nangka":
        return (
          <g>
            {/* Huge plump green-yellow spiky oval nangka */}
            <g transform="translate(45, 55)">
              <rect x="-3" y="-38" width="6" height="12" rx="3" fill="#6B4423" />
              <ellipse rx="27" ry="31" fill={`url(#${uid}-skin)`} />
              {/* Hexagonal spiky nubs */}
              {[
                [-14, -17], [-4, -20], [6, -19], [15, -14],
                [-19, -5], [-9, -7], [2, -6], [13, -4], [20, 2],
                [-18, 8], [-8, 6], [3, 8], [14, 9],
                [-12, 19], [-1, 20], [10, 18],
              ].map(([x, y], i) => (
                <polygon
                  key={i}
                  points={`${x},${y - 3} ${x + 3},${y + 2} ${x - 3},${y + 2}`}
                  fill="#4D7C0F"
                  opacity="0.7"
                />
              ))}
              <ellipse cx="-10" cy="-10" rx="8" ry="12" fill="#ECFCCB" opacity="0.3" transform="rotate(-20 -10 -10)" />
            </g>
            {/* Bright golden-yellow sweet nangka slice */}
            <g transform="translate(81, 72)">
              <path d="M-12 -14 C6 -16 16 -4 14 11 C12 20 -4 21 -12 13 C-16 6 -16 -6 -12 -14 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
              <path d="M-6 -6 C2 -7 7 0 6 7 C5 12 -3 12 -6 7 Z" fill="#FEF08A" opacity="0.75" />
            </g>
          </g>
        );

      // ==================== MATA KUCING ====================
      case "mata-kucing":
        return (
          <g>
            <path d="M35 28 Q56 26 74 44" stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M56 28 Q68 14 82 22 Q72 34 56 32 Z" fill={`url(#${uid}-leaf)`} />
            {/* Cluster of small russet-brown spheres */}
            {[
              { x: 38, y: 48, r: 12.5 },
              { x: 58, y: 46, r: 13 },
              { x: 45, y: 67, r: 13.5 },
              { x: 29, y: 65, r: 11.5 },
            ].map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y} r={b.r} fill={`url(#${uid}-skin)`} />
                <circle cx={b.x - 3} cy={b.y - 4} r="3" fill="#FDE68A" opacity="0.35" />
              </g>
            ))}
            {/* Iconic peeled translucent white eye with shiny black "cat's eye" pupil seed! */}
            <g transform="translate(76, 70)">
              <circle r="15" fill={`url(#${uid}-flesh)`} stroke="#D6C7A9" strokeWidth="1.2" />
              <circle r="7.5" fill="#291709" />
              <circle cx="-2.5" cy="-2.5" r="2.4" fill="#FFFFFF" opacity="0.9" />
              <ellipse cx="-6" cy="-7" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.7" transform="rotate(-35 -6 -7)" />
            </g>
          </g>
        );

      // ==================== CIKU ====================
      case "ciku":
        return (
          <g>
            {/* Whole fuzzy brown egg-shaped ciku */}
            <g transform="translate(42, 56) rotate(-12)">
              <rect x="-2" y="-31" width="4" height="8" rx="2" fill="#5C3418" />
              <ellipse rx="21" ry="26" fill={`url(#${uid}-skin)`} />
              {/* Subtle fuzzy speckle */}
              {[-9, -2, 6, 11, -6, 3].map((x, i) => (
                <circle key={i} cx={x} cy={(i % 3) * 10 - 10} r="1.4" fill="#5C3418" opacity="0.45" />
              ))}
              <ellipse cx="-7" cy="-9" rx="6" ry="9" fill="#FDE68A" opacity="0.22" />
            </g>
            {/* Halved ciku with caramel-amber flesh & 2 glossy black seeds */}
            <g transform="translate(76, 68) rotate(16)">
              <ellipse rx="17" ry="22" fill="#8C5830" />
              <ellipse rx="14.5" ry="19.5" fill="#E09F5A" />
              <ellipse rx="8.5" ry="12" fill="#F3C178" opacity="0.65" />
              <ellipse cx="-4" cy="-3" rx="2.6" ry="5.5" fill="#1C1917" transform="rotate(-12 -4 -3)" />
              <ellipse cx="4" cy="4" rx="2.6" ry="5.5" fill="#1C1917" transform="rotate(14 4 4)" />
              <circle cx="-4.7" cy="-5" r="1" fill="#FFFFFF" opacity="0.8" />
              <circle cx="3.3" cy="2" r="1" fill="#FFFFFF" opacity="0.8" />
            </g>
          </g>
        );

      // ==================== BELIMBING ====================
      case "belimbing":
        return (
          <g>
            {/* Whole 5-ribbed golden-yellow starfruit */}
            <g transform="translate(42, 55) rotate(-14)">
              <path
                d="M0 -31 C16 -24 22 -8 19 14 C16 26 7 31 0 32 C-7 31 -16 26 -19 14 C-22 -8 -16 -24 0 -31 Z"
                fill={`url(#${uid}-skin)`}
              />
              {/* Prominent sculptural ribs */}
              <path d="M0 -30 C6 -12 6 12 0 31" stroke="#A16207" strokeWidth="2.5" fill="none" opacity="0.55" />
              <path d="M-11 -22 C-5 -6 -5 10 -9 24" stroke="#84CC16" strokeWidth="2" fill="none" opacity="0.55" />
              <path d="M11 -22 C6 -6 6 10 9 24" stroke="#84CC16" strokeWidth="2" fill="none" opacity="0.55" />
              <ellipse cx="-6" cy="-8" rx="4" ry="12" fill="#FEF9C3" opacity="0.6" />
            </g>
            {/* Iconic 5-pointed star cross-section slice! */}
            <g transform="translate(77, 72) rotate(12)">
              <path
                d="M0 -22 Q5 -9 21 -7 Q9 3 13 19 Q0 10 -13 19 Q-9 3 -21 -7 Q-5 -9 0 -22 Z"
                fill="#FDE047"
                stroke="#84CC16"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M0 -13 Q3 -5 12 -4 Q5 2 8 11 Q0 6 -8 11 Q-5 2 -12 -4 Q-3 -5 0 -13 Z"
                fill="#FEF9C3"
                opacity="0.7"
              />
              <circle cx="0" cy="-4" r="1.4" fill="#92400E" />
              <circle cx="4" cy="2" r="1.4" fill="#92400E" />
              <circle cx="-4" cy="2" r="1.4" fill="#92400E" />
            </g>
          </g>
        );

      // ==================== JAMBU BATU ====================
      case "jambu-batu":
        return (
          <g>
            {/* Leaf & whole green guava */}
            <path d="M46 28 Q58 14 72 22 Q62 34 46 32 Z" fill={`url(#${uid}-leaf)`} />
            <circle cx="44" cy="56" r="24" fill={`url(#${uid}-skin)`} />
            <ellipse cx="35" cy="46" rx="7" ry="5" fill="#DCFCE7" opacity="0.55" transform="rotate(-30 35 46)" />
            {/* Halved guava showing vibrant rosy-pink seeded interior */}
            <g transform="translate(76, 70)">
              <circle r="19" fill="#22C55E" />
              <circle r="16.5" fill="#FFF7ED" />
              <circle r="14.5" fill="#FB7185" />
              <circle r="8.5" fill="#F43F5E" opacity="0.55" />
              {[-6, -2, 3, 7, -5, 1, 6, -1].map((x, i) => (
                <circle key={i} cx={x} cy={((i * 5) % 13) - 6} r="1.4" fill="#FEF3C7" />
              ))}
            </g>
          </g>
        );

      // ==================== JAMBU AIR ====================
      case "jambu-air":
        return (
          <g>
            {/* Two glossy waxy bell-shaped rose-red water apples */}
            <path d="M52 20 Q66 12 76 24 Q64 32 52 26 Z" fill={`url(#${uid}-leaf)`} />
            <g transform="translate(42, 58) rotate(-10)">
              <path
                d="M-6 -26 C-12 -10 -22 4 -18 18 C-14 27 14 27 18 18 C22 4 12 -10 6 -26 Z"
                fill={`url(#${uid}-skin)`}
              />
              <ellipse cx="-7" cy="2" rx="4.5" ry="12" fill="#FFF1F2" opacity="0.55" transform="rotate(-10 -7 2)" />
              <path d="M-8 23 Q0 27 8 23" stroke="#881337" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
            <g transform="translate(74, 65) rotate(14)">
              <path
                d="M-5 -21 C-10 -8 -18 3 -15 15 C-11 23 11 23 15 15 C18 3 10 -8 5 -21 Z"
                fill={`url(#${uid}-skin)`}
              />
              <ellipse cx="-5" cy="1" rx="3.5" ry="9" fill="#FFF1F2" opacity="0.55" transform="rotate(-8 -5 1)" />
            </g>
          </g>
        );

      // ==================== KEDONDONG ====================
      case "kedondong":
        return (
          <g>
            {/* Compound tropical leaves */}
            <path d="M54 24 Q70 12 86 20 Q74 34 56 32 Z" fill={`url(#${uid}-leaf)`} />
            <path d="M46 28 Q30 14 18 24 Q30 36 46 34 Z" fill={`url(#${uid}-leaf)`} />
            {/* Crisp oval bright-green ambarella pair */}
            <g transform="translate(46, 58) rotate(-14)">
              <ellipse rx="20" ry="26" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-7" cy="-9" rx="6" ry="11" fill="#ECFCCB" opacity="0.52" transform="rotate(-12 -7 -9)" />
            </g>
            <g transform="translate(76, 69) rotate(18)">
              <ellipse rx="16" ry="21" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-5" cy="-6" rx="4.5" ry="8" fill="#ECFCCB" opacity="0.5" transform="rotate(-10 -5 -6)" />
            </g>
          </g>
        );

      // ==================== SALAK ====================
      case "salak":
        return (
          <g>
            {/* Iconic teardrop chestnut-brown scaly snake fruit */}
            <g transform="translate(46, 56) rotate(-8)">
              <path
                d="M0 -30 C8 -16 23 -2 22 14 C21 26 11 30 0 30 C-11 30 -21 26 -22 14 C-23 -2 -8 -16 0 -30 Z"
                fill={`url(#${uid}-skin)`}
              />
              {/* Diamond reptile scales */}
              {[
                [0, -14], [-8, -4], [8, -4],
                [-14, 7], [0, 7], [14, 7],
                [-8, 18], [8, 18],
              ].map(([x, y], i) => (
                <path
                  key={i}
                  d={`M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y} Z`}
                  fill="none"
                  stroke="#451A03"
                  strokeWidth="1.4"
                  opacity="0.7"
                />
              ))}
              <ellipse cx="-6" cy="0" rx="5" ry="10" fill="#FDBA74" opacity="0.28" />
            </g>
            {/* Peeled glossy ivory-cream salak clove */}
            <g transform="translate(80, 72) rotate(12)">
              <path
                d="M0 -16 C10 -12 13 2 10 13 C6 18 -6 18 -10 13 C-13 2 -10 -12 0 -16 Z"
                fill="#FEF9EE"
                stroke="#E5D5B7"
                strokeWidth="1.4"
              />
              <ellipse cx="-3" cy="-4" rx="3.5" ry="6" fill="#FFFFFF" opacity="0.85" />
            </g>
          </g>
        );

      // ==================== KUNDANG ====================
      case "kundang":
        return (
          <g>
            <path d="M52 22 Q74 16 86 30 Q70 38 52 30 Z" fill={`url(#${uid}-leaf)`} />
            <path d="M48 24 Q28 16 18 30 Q34 38 48 30 Z" fill={`url(#${uid}-leaf)`} />
            <g transform="translate(42, 58) rotate(-14)">
              <ellipse rx="18" ry="23" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-6" cy="-7" rx="5" ry="9" fill="#FFF7ED" opacity="0.58" />
            </g>
            <g transform="translate(74, 65) rotate(14)">
              <ellipse rx="17" ry="21" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-5" cy="-6" rx="4.5" ry="8" fill="#FFF7ED" opacity="0.55" />
            </g>
          </g>
        );

      // ==================== KUINI ====================
      case "kuini":
        return (
          <g>
            {/* Plump emerald-green fragrant wild mango */}
            <g transform="translate(44, 56) rotate(-16)">
              <rect x="-2" y="-33" width="4.5" height="9" rx="2" fill="#6B4423" />
              <path
                d="M0 -26 C18 -24 25 -6 21 15 C18 28 4 32 -6 27 C-20 20 -23 -2 -16 -18 C-11 -25 -5 -26 0 -26 Z"
                fill={`url(#${uid}-skin)`}
              />
              <ellipse cx="-6" cy="-8" rx="6" ry="12" fill="#ECFCCB" opacity="0.45" />
            </g>
            {/* Juicy deep-orange kuini crescent */}
            <g transform="translate(78, 72) rotate(14)">
              <path d="M-12 -18 C12 -16 18 4 10 19 C2 23 -12 18 -14 5 C-15 -6 -14 -14 -12 -18 Z" fill="#F97316" stroke="#65A30D" strokeWidth="2.5" />
              <ellipse cx="0" cy="0" rx="5" ry="10" fill="#FED7AA" opacity="0.5" />
            </g>
          </g>
        );

      // ==================== DABAI ====================
      case "dabai":
        return (
          <g>
            <path d="M40 24 Q62 20 80 34" stroke="#6B4423" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            {/* Glossy deep purple-black Sarawak olive-shaped dabai fruits */}
            {[
              { x: 38, y: 54, rot: -18 },
              { x: 60, y: 48, rot: 8 },
              { x: 50, y: 72, rot: -8 },
            ].map((p, i) => (
              <g key={i} transform={`translate(${p.x}, ${p.y}) rotate(${p.rot})`}>
                <ellipse rx="11.5" ry="18" fill={`url(#${uid}-skin)`} />
                <ellipse cx="-3.5" cy="-6" rx="3" ry="7" fill="#C7D2FE" opacity="0.45" />
              </g>
            ))}
            {/* Halved dabai revealing iconic golden-yellow creamy flesh & elongated seed */}
            <g transform="translate(80, 68) rotate(16)">
              <ellipse rx="12" ry="19" fill="#1E1B4B" />
              <ellipse rx="9.5" ry="16" fill="#FACC15" />
              <ellipse rx="4.2" ry="10" fill="#B45309" />
              <ellipse cx="-1.5" cy="-3" rx="1.2" ry="4" fill="#FDE68A" opacity="0.6" />
            </g>
          </g>
        );

      // ==================== TARAP ====================
      case "tarap":
        return (
          <g>
            {/* Rounded velvety light-green Borneo tarap with soft bumps */}
            <g transform="translate(46, 56)">
              <rect x="-2.5" y="-34" width="5" height="9" rx="2.5" fill="#6B4423" />
              <ellipse rx="25" ry="27" fill={`url(#${uid}-skin)`} />
              {[
                [-12, -14], [0, -17], [12, -13],
                [-17, -2], [-6, -4], [6, -3], [16, -1],
                [-14, 10], [-2, 11], [10, 10],
                [-5, 19], [6, 18],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.2" fill="#4D7C0F" opacity="0.48" />
              ))}
              <ellipse cx="-8" cy="-9" rx="7" ry="10" fill="#ECFCCB" opacity="0.4" />
            </g>
            {/* Snowy-white creamy tarap arils cluster */}
            <g transform="translate(79, 73)">
              <circle cx="-6" cy="-5" r="8" fill="#FFFDF8" stroke="#E7E5E4" strokeWidth="1" />
              <circle cx="6" cy="-4" r="8" fill="#FFFDF8" stroke="#E7E5E4" strokeWidth="1" />
              <circle cx="0" cy="6" r="8.5" fill="#FFFDF8" stroke="#E7E5E4" strokeWidth="1" />
              <circle cx="-8" cy="-7" r="2.5" fill="#FFFFFF" />
              <circle cx="4" cy="-6" r="2.5" fill="#FFFFFF" />
              <circle cx="-2" cy="4" r="2.5" fill="#FFFFFF" />
            </g>
          </g>
        );

      // ==================== BAMBANGAN ====================
      case "bambangan":
        return (
          <g>
            {/* Large sturdy warm-brown round Sabah wild mango */}
            <g transform="translate(44, 56)">
              <rect x="-3" y="-35" width="6" height="9" rx="2.5" fill="#451A03" />
              <ellipse rx="25" ry="27" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-8" cy="-9" rx="7" ry="10" fill="#FDE68A" opacity="0.25" transform="rotate(-15 -8 -9)" />
            </g>
            {/* Vivid saffron-orange juicy slice */}
            <g transform="translate(79, 71) rotate(14)">
              <path d="M-13 -16 C10 -17 18 2 12 18 C3 23 -12 18 -14 4 Z" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.4" />
              <path d="M-7 -9 C5 -9 10 2 6 12 C1 15 -7 12 -8 3 Z" fill="#FDBA74" opacity="0.65" />
            </g>
          </g>
        );

      // ==================== RAMBAI ====================
      case "rambai":
        return (
          <g>
            {/* Hanging woody raceme with grape-like golden-cream rambai */}
            <path d="M58 18 Q56 48 58 84" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M58 22 Q74 12 86 22 Q74 32 58 28 Z" fill={`url(#${uid}-leaf)`} />
            {[
              [44, 34], [69, 36],
              [41, 50], [56, 48], [72, 52],
              [43, 66], [62, 65], [75, 68],
              [49, 80], [65, 80],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="9.5" fill={`url(#${uid}-skin)`} />
                <circle cx={x - 3} cy={y - 3} r="2.8" fill="#FFFBEB" opacity="0.58" />
              </g>
            ))}
          </g>
        );

      // ==================== SENTUL ====================
      case "sentul":
        return (
          <g>
            <path d="M46 26 Q60 14 74 22 Q62 34 46 30 Z" fill={`url(#${uid}-leaf)`} />
            <circle cx="44" cy="56" r="24" fill={`url(#${uid}-skin)`} />
            <ellipse cx="36" cy="46" rx="7" ry="5" fill="#FEF3C7" opacity="0.45" transform="rotate(-25 36 46)" />
            {/* Halved sentul showing cottony white wedges inside golden rind */}
            <g transform="translate(76, 72)">
              <circle r="18" fill="#C9872A" />
              <circle r="14.5" fill="#FDE68A" />
              {[0, 90, 180, 270].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-6"
                  rx="5.2"
                  ry="6.5"
                  fill="#FFFDF8"
                  stroke="#E7D8B9"
                  strokeWidth="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>
        );

      // ==================== CERMAI ====================
      case "cermai":
        return (
          <g>
            <path d="M30 26 Q60 22 86 34" stroke="#65A30D" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M58 24 Q72 10 84 18 Q74 30 58 28 Z" fill={`url(#${uid}-leaf)`} />
            {/* Scalloped pale chartreuse 6-lobed little cermai berries */}
            {[
              { x: 40, y: 46, r: 12 },
              { x: 65, y: 45, r: 12 },
              { x: 52, y: 64, r: 13 },
              { x: 34, y: 68, r: 11 },
              { x: 74, y: 67, r: 11.5 },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y})`}>
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <circle
                    key={deg}
                    cx={Math.cos((deg * Math.PI) / 180) * (b.r * 0.42)}
                    cy={Math.sin((deg * Math.PI) / 180) * (b.r * 0.42)}
                    r={b.r * 0.56}
                    fill={`url(#${uid}-skin)`}
                  />
                ))}
                <circle r={b.r * 0.25} fill="#84CC16" opacity="0.6" />
                <circle cx={-3} cy={-3} r={2.4} fill="#FFFFFF" opacity="0.65" />
              </g>
            ))}
          </g>
        );

      // ==================== DURIAN BELANDA ====================
      case "durian-belanda":
        return (
          <g>
            {/* Heart-shaped dark green soursop with soft curved spines */}
            <g transform="translate(46, 56) rotate(-10)">
              <rect x="-2.5" y="-34" width="5" height="9" rx="2.5" fill="#5C3418" />
              <path
                d="M0 -27 C18 -27 28 -10 24 10 C20 26 8 33 0 33 C-10 33 -22 24 -24 8 C-26 -12 -16 -27 0 -27 Z"
                fill={`url(#${uid}-skin)`}
              />
              {/* Soft curved spines */}
              {[
                [-12, -16], [2, -18], [13, -12],
                [-17, -2], [-4, -4], [9, -2], [18, 4],
                [-14, 12], [-1, 12], [11, 14],
                [-4, 24],
              ].map(([x, y], i) => (
                <path
                  key={i}
                  d={`M${x} ${y} Q${x + 3} ${y - 4} ${x + 5} ${y - 2}`}
                  stroke="#052E16"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              ))}
              <ellipse cx="-8" cy="-8" rx="6" ry="12" fill="#BBF7D0" opacity="0.28" />
            </g>
            {/* Creamy white soursop half with black seeds */}
            <g transform="translate(80, 70) rotate(14)">
              <path d="M-12 -16 C10 -18 18 -2 14 14 C10 22 -8 22 -14 12 C-17 4 -16 -10 -12 -16 Z" fill="#15803D" />
              <path d="M-9 -12 C7 -14 13 -1 10 11 C7 17 -6 17 -10 9 C-13 3 -12 -8 -9 -12 Z" fill="#FFFDF8" />
              <ellipse cx="-2" cy="-3" rx="2" ry="3.8" fill="#1C1917" />
              <ellipse cx="4" cy="4" rx="2" ry="3.8" fill="#1C1917" />
              <ellipse cx="-4" cy="7" rx="2" ry="3.5" fill="#1C1917" />
            </g>
          </g>
        );

      // ==================== LIMAU BALI ====================
      case "limau-bali":
        return (
          <g>
            {/* Large pear-rounded pale green pomelo */}
            <path d="M44 22 Q58 12 72 20 Q60 32 44 28 Z" fill={`url(#${uid}-leaf)`} />
            <g transform="translate(43, 56)">
              <path d="M0 -28 C14 -24 25 -10 25 8 C25 22 14 29 0 29 C-14 29 -25 22 -25 8 C-25 -10 -14 -24 0 -28 Z" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-8" cy="-6" rx="6" ry="10" fill="#F7FEE7" opacity="0.5" transform="rotate(-15 -8 -6)" />
            </g>
            {/* Thick white-pithed pomelo half with ruby-pink segments! */}
            <g transform="translate(76, 71)">
              <circle r="20" fill="#84CC16" />
              <circle r="17.5" fill="#FFFDF5" />
              <circle r="13.5" fill="#FB7185" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos((deg * Math.PI) / 180) * 13.5}
                  y2={Math.sin((deg * Math.PI) / 180) * 13.5}
                  stroke="#FFFDF5"
                  strokeWidth="1.5"
                />
              ))}
              <circle r="2" fill="#FFFDF5" />
            </g>
          </g>
        );

      // ==================== LIMAU KASTURI ====================
      case "limau-kasturi":
        return (
          <g>
            <path d="M48 26 Q64 14 78 24 Q64 34 48 30 Z" fill={`url(#${uid}-leaf)`} />
            <circle cx="44" cy="56" r="22" fill={`url(#${uid}-skin)`} />
            <ellipse cx="36" cy="47" rx="6" ry="4" fill="#DCFCE7" opacity="0.45" transform="rotate(-30 36 47)" />
            {/* Signature bright orange-gold interior inside deep green rind */}
            <g transform="translate(76, 71)">
              <circle r="18" fill="#15803D" />
              <circle r="16" fill="#FEF3C7" />
              <circle r="14.5" fill="#FB923C" />
              {[0, 51, 102, 153, 204, 255, 306].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos((deg * Math.PI) / 180) * 14.5}
                  y2={Math.sin((deg * Math.PI) / 180) * 14.5}
                  stroke="#FEF3C7"
                  strokeWidth="1.4"
                />
              ))}
              <circle r="2.2" fill="#FEF3C7" />
            </g>
          </g>
        );

      // ==================== LIMAU NIPIS ====================
      case "limau-nipis":
        return (
          <g>
            <path d="M46 25 Q62 15 74 24 Q62 34 46 30 Z" fill={`url(#${uid}-leaf)`} />
            <ellipse cx="43" cy="56" rx="22" ry="24" fill={`url(#${uid}-skin)`} />
            <ellipse cx="35" cy="47" rx="6" ry="4" fill="#DCFCE7" opacity="0.52" transform="rotate(-25 35 47)" />
            {/* Fresh bright lime-green wheel slice */}
            <g transform="translate(76, 71)">
              <circle r="18.5" fill="#16A34A" />
              <circle r="16.5" fill="#F0FDF4" />
              <circle r="14.8" fill="#86EFAC" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos((deg * Math.PI) / 180) * 14.8}
                  y2={Math.sin((deg * Math.PI) / 180) * 14.8}
                  stroke="#F0FDF4"
                  strokeWidth="1.5"
                />
              ))}
              <circle r="2.2" fill="#F0FDF4" />
            </g>
          </g>
        );

      // ==================== LIMAU PURUT ====================
      case "limau-purut":
        return (
          <g>
            {/* Unmistakable figure-8 double-lobed kaffir lime leaf */}
            <g transform="translate(76, 40) rotate(24)">
              <ellipse cx="0" cy="-10" rx="10" ry="12" fill={`url(#${uid}-leaf)`} />
              <ellipse cx="0" cy="9" rx="8.5" ry="10" fill={`url(#${uid}-leaf)`} />
              <line x1="0" y1="-20" x2="0" y2="18" stroke="#14532D" strokeWidth="1.4" opacity="0.6" />
            </g>
            {/* Bumpy crinkled deep-green kaffir lime */}
            <g transform="translate(46, 58)">
              {[
                [0, -18], [14, -12], [18, 2], [12, 16],
                [0, 20], [-14, 15], [-19, 1], [-14, -13],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="9" fill={`url(#${uid}-skin)`} />
              ))}
              <circle r="18" fill={`url(#${uid}-skin)`} />
              {[
                [-8, -7], [5, -9], [-10, 5], [2, 3], [10, 6], [-2, 12],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.4" fill="#22C55E" opacity="0.38" />
              ))}
              <ellipse cx="-7" cy="-9" rx="5" ry="3.5" fill="#BBF7D0" opacity="0.4" transform="rotate(-25 -7 -9)" />
            </g>
          </g>
        );

      // ==================== LIMAU MANDARIN ====================
      case "limau-mandarin":
        return (
          <g>
            <path d="M50 28 Q66 16 80 24 Q68 36 50 32 Z" fill={`url(#${uid}-leaf)`} />
            <rect x="46" y="25" width="4" height="7" rx="2" fill="#6B4423" />
            {/* Plump oblate tangerine */}
            <ellipse cx="48" cy="57" rx="26" ry="23" fill={`url(#${uid}-skin)`} />
            <ellipse cx="38" cy="48" rx="7" ry="4.5" fill="#FFEDD5" opacity="0.55" transform="rotate(-25 38 48)" />
            {/* Peeled juicy orange segment */}
            <g transform="translate(80, 74) rotate(-18)">
              <path d="M-15 2 C-10 -12 10 -12 15 2 C8 11 -8 11 -15 2 Z" fill="#FB923C" stroke="#FED7AA" strokeWidth="1.5" />
              <path d="M-8 1 C-4 -6 4 -6 8 1" stroke="#FFEDD5" strokeWidth="1.4" fill="none" />
            </g>
          </g>
        );

      // ==================== LAICI ====================
      case "laici":
        return (
          <g>
            <path d="M44 24 Q64 16 82 26 Q66 36 48 30 Z" fill={`url(#${uid}-leaf)`} />
            {/* Bumpy rosy-red lychee */}
            <g transform="translate(44, 57)">
              <circle r="22" fill={`url(#${uid}-skin)`} />
              {[
                [-10, -10], [0, -13], [10, -9],
                [-13, 1], [-3, -1], [8, 2],
                [-9, 11], [2, 12], [11, 9],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="2.6" fill="#FDA4AF" opacity="0.45" />
              ))}
              <ellipse cx="-7" cy="-8" rx="5" ry="3.5" fill="#FFF1F2" opacity="0.5" transform="rotate(-25 -7 -8)" />
            </g>
            {/* Peeled pearly translucent white lychee */}
            <g transform="translate(78, 70)">
              <path d="M-15 2 A15 15 0 0 0 15 2 L12 11 A14 14 0 0 1 -12 11 Z" fill="#E11D48" />
              <circle cy="-2" r="13.5" fill={`url(#${uid}-flesh)`} stroke="#E7E5E4" strokeWidth="1" />
              <ellipse cx="-4" cy="-6" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.9" transform="rotate(-25 -4 -6)" />
            </g>
          </g>
        );

      // ==================== LONGAN ====================
      case "longan":
        return (
          <g>
            <path d="M36 28 Q58 22 76 38" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            {[
              { x: 38, y: 50, r: 14 },
              { x: 61, y: 47, r: 14 },
              { x: 48, y: 69, r: 14.5 },
            ].map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y} r={b.r} fill={`url(#${uid}-skin)`} />
                <ellipse cx={b.x - 4} cy={b.y - 5} rx="4" ry="2.8" fill="#FFFBEB" opacity="0.5" transform={`rotate(-25 ${b.x - 4} ${b.y - 5})`} />
              </g>
            ))}
            {/* Peeled translucent pearl with dark seed */}
            <g transform="translate(78, 71)">
              <circle r="14.5" fill={`url(#${uid}-flesh)`} stroke="#E5D5B7" strokeWidth="1" />
              <circle r="6" fill="#3B1D0A" opacity="0.88" />
              <circle cx="-2" cy="-2" r="2" fill="#FFFFFF" opacity="0.85" />
            </g>
          </g>
        );

      // ==================== MARKISA ====================
      case "markisa":
        return (
          <g>
            {/* Glossy deep-purple passion fruit */}
            <circle cx="43" cy="56" r="23" fill={`url(#${uid}-skin)`} />
            <ellipse cx="34" cy="46" rx="6.5" ry="4.5" fill="#F3E8FF" opacity="0.45" transform="rotate(-30 34 46)" />
            {/* Halved passion fruit overflowing with golden pulp & black seeds */}
            <g transform="translate(76, 70)">
              <circle r="20" fill="#6B21A8" />
              <circle r="17" fill="#FAF5FF" />
              <circle r="14.5" fill="#F59E0B" />
              {[
                [-6, -5], [2, -7], [8, -2],
                [-7, 3], [0, 1], [6, 6],
                [-2, 9],
              ].map(([x, y], i) => (
                <g key={i}>
                  <ellipse cx={x} cy={y} rx="3.2" ry="2.4" fill="#FDE047" opacity="0.7" />
                  <ellipse cx={x} cy={y} rx="1.6" ry="2.2" fill="#1C1917" />
                </g>
              ))}
            </g>
          </g>
        );

      // ==================== BUAH NONA ====================
      case "nona":
        return (
          <g>
            {/* Segmented bumpy pastel-green sugar apple */}
            <g transform="translate(46, 56)">
              <rect x="-2.5" y="-33" width="5" height="9" rx="2.5" fill="#6B4423" />
              {[
                [0, -18], [-12, -13], [12, -13],
                [-18, -1], [-6, -2], [6, -2], [18, -1],
                [-14, 11], [0, 12], [14, 11],
                [-7, 21], [7, 21],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="9.5" fill={`url(#${uid}-skin)`} stroke="#15803D" strokeWidth="1.2" />
              ))}
              <ellipse cx="-8" cy="-10" rx="5" ry="3.5" fill="#F0FDF4" opacity="0.55" />
            </g>
            {/* Creamy white nona half with black seeds */}
            <g transform="translate(80, 72)">
              <circle r="16.5" fill="#22C55E" />
              <circle r="14" fill="#FFFDF8" />
              <ellipse cx="-4" cy="-3" rx="2" ry="3.8" fill="#1C1917" transform="rotate(-15 -4 -3)" />
              <ellipse cx="5" cy="-2" rx="2" ry="3.8" fill="#1C1917" transform="rotate(15 5 -2)" />
              <ellipse cx="0" cy="6" rx="2" ry="3.8" fill="#1C1917" />
            </g>
          </g>
        );

      // ==================== ASAM JAWA ====================
      case "asam-jawa":
        return (
          <g>
            {/* Curved waisted brown tamarind pods */}
            <g transform="translate(50, 48) rotate(-18)">
              <path
                d="M-32 4 C-26 -10 -12 -10 -4 -4 C4 -11 18 -11 26 -2 C34 5 30 16 20 15 C10 14 2 10 -6 14 C-16 19 -34 15 -32 4 Z"
                fill={`url(#${uid}-skin)`}
              />
              <ellipse cx="-16" cy="2" rx="6" ry="3" fill="#FDE68A" opacity="0.28" />
              <ellipse cx="12" cy="1" rx="7" ry="3" fill="#FDE68A" opacity="0.28" />
            </g>
            {/* Second pod partially cracked showing rich glossy dark-amber tamarind paste */}
            <g transform="translate(60, 72) rotate(10)">
              <path
                d="M-28 2 C-22 -10 -8 -10 0 -4 C8 -10 22 -9 28 0 C32 9 22 16 12 13 C2 10 -6 14 -16 14 C-25 14 -32 9 -28 2 Z"
                fill="#5C2808"
              />
              <path
                d="M-24 2 C-19 -6 -10 -6 -3 -1 C2 -6 11 -6 16 -1 C10 7 -4 8 -24 2 Z"
                fill="#92400E"
              />
              <ellipse cx="-10" cy="2" rx="5" ry="2.5" fill="#F59E0B" opacity="0.45" />
              <ellipse cx="8" cy="2" rx="5" ry="2.5" fill="#F59E0B" opacity="0.4" />
            </g>
          </g>
        );

      // ==================== ANGGUR ====================
      case "anggur":
        return (
          <g>
            {/* Green vine leaf + curly tendril */}
            <path d="M54 20 Q72 10 82 22 Q70 34 54 28 Z" fill={`url(#${uid}-leaf)`} />
            <path d="M52 24 C44 12 34 14 36 22 C38 27 45 26 44 21" stroke="#15803D" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            {/* Pyramidal cluster of glossy 3D purple grapes */}
            {[
              [42, 38], [56, 36], [70, 39],
              [36, 51], [50, 50], [64, 51], [76, 52],
              [43, 64], [57, 64], [69, 65],
              [50, 76], [62, 76],
              [56, 86],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="9.5" fill={`url(#${uid}-skin)`} />
                <ellipse cx={x - 3} cy={y - 3.5} rx="3" ry="2" fill="#EDE9FE" opacity="0.65" transform={`rotate(-30 ${x - 3} ${y - 3.5})`} />
              </g>
            ))}
          </g>
        );

      // ==================== TEMBIKAI SUSU ====================
      case "tembikai-susu":
        return (
          <g>
            {/* Smooth pale creamy-ivory honeydew melon */}
            <circle cx="44" cy="56" r="25" fill={`url(#${uid}-skin)`} />
            <ellipse cx="35" cy="46" rx="7.5" ry="5" fill="#FFFFFF" opacity="0.7" transform="rotate(-30 35 46)" />
            {/* Fresh pastel-green crescent slice */}
            <g transform="translate(73, 73) rotate(-18)">
              <path d="M-24 -2 A24 24 0 0 0 24 -2 Z" fill="#BEF264" />
              <path d="M-21 -2 A21 21 0 0 0 21 -2 Z" fill="#D9F99D" />
              <path d="M-14 -2 A14 14 0 0 0 14 -2 Z" fill="#ECFCCB" />
            </g>
          </g>
        );

      // ==================== SUKUN ====================
      case "sukun":
        return (
          <g>
            <path d="M52 24 Q68 12 82 22 Q70 34 54 30 Z" fill={`url(#${uid}-leaf)`} />
            <g transform="translate(46, 57)">
              <circle r="24" fill={`url(#${uid}-skin)`} />
              {/* Hexagonal patterned mosaic dots */}
              {[
                [-10, -12], [0, -14], [10, -11],
                [-15, -2], [-5, -3], [6, -2], [15, 0],
                [-12, 9], [-1, 10], [10, 10],
                [-4, 18], [6, 17],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3" fill="none" stroke="#3F6212" strokeWidth="1.2" opacity="0.55" />
              ))}
              <ellipse cx="-8" cy="-8" rx="6" ry="9" fill="#ECFCCB" opacity="0.38" />
            </g>
            {/* Creamy-ivory breadfruit slice */}
            <g transform="translate(79, 72)">
              <circle r="17" fill="#65A30D" />
              <circle r="14.5" fill="#FEFCE8" />
              <circle r="5" fill="#FDE68A" opacity="0.7" />
            </g>
          </g>
        );

      // ==================== DELIMA ====================
      case "delima":
        return (
          <g>
            {/* Ruby-crimson crowned pomegranate */}
            <g transform="translate(44, 57)">
              <path d="M-7 -24 L-9 -33 L-3 -28 L0 -34 L3 -28 L9 -33 L7 -24 Z" fill="#B91C1C" />
              <circle r="24" fill={`url(#${uid}-skin)`} />
              <ellipse cx="-8" cy="-8" rx="6.5" ry="4.5" fill="#FECACA" opacity="0.5" transform="rotate(-30 -8 -8)" />
            </g>
            {/* Opened pomegranate wedge sparkling with ruby jewel arils */}
            <g transform="translate(77, 71)">
              <circle r="19" fill="#B91C1C" />
              <circle r="16.5" fill="#FEF3C7" />
              {[
                [-7, -6], [0, -8], [7, -5],
                [-9, 2], [-2, 0], [5, 2], [10, 3],
                [-5, 9], [3, 9],
              ].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="3.4" fill="#DC2626" />
                  <circle cx={x - 1} cy={y - 1} r="1" fill="#FECACA" />
                </g>
              ))}
            </g>
          </g>
        );

      // ==================== AVOKADO ====================
      case "avokado":
        return (
          <g>
            {/* Pear-shaped dark forest-green avocado */}
            <g transform="translate(42, 56) rotate(-10)">
              <path
                d="M0 -30 C11 -28 17 -10 21 6 C24 22 14 31 0 31 C-14 31 -24 22 -21 6 C-17 -10 -11 -28 0 -30 Z"
                fill={`url(#${uid}-skin)`}
              />
              <ellipse cx="-6" cy="-4" rx="4.5" ry="11" fill="#BEF264" opacity="0.28" />
            </g>
            {/* Halved creamy avocado with glossy brown round pit */}
            <g transform="translate(76, 63) rotate(12)">
              <path
                d="M0 -24 C9 -22 14 -7 17 6 C19 19 11 26 0 26 C-11 26 -19 19 -17 6 C-14 -7 -9 -22 0 -24 Z"
                fill="#1A2E05"
              />
              <path
                d="M0 -21 C7 -19 11 -6 14 5 C16 16 9 23 0 23 C-9 23 -16 16 -14 5 C-11 -6 -7 -19 0 -21 Z"
                fill="#D9F99D"
              />
              <path
                d="M0 -15 C5 -13 8 -4 10 4 C11 13 6 18 0 18 C-6 18 -11 13 -10 4 C-8 -4 -5 -13 0 -15 Z"
                fill="#FEF08A"
                opacity="0.7"
              />
              <circle cx="0" cy="7" r="8.5" fill="#78350F" />
              <ellipse cx="-2.5" cy="4.5" rx="3" ry="2" fill="#FDE68A" opacity="0.5" transform="rotate(-30 -2.5 4.5)" />
            </g>
          </g>
        );

      // ==================== BUAH BIDARA ====================
      case "buah-bidara":
        return (
          <g>
            <path d="M46 25 Q62 14 76 23 Q64 34 48 30 Z" fill={`url(#${uid}-leaf)`} />
            <rect x="43" y="24" width="3.5" height="7" rx="1.8" fill="#6B4423" />
            {/* Shiny crisp apple-green miniature jujube (epal kampung) */}
            <ellipse cx="44" cy="56" rx="22" ry="23" fill={`url(#${uid}-skin)`} />
            <ellipse cx="35" cy="46" rx="6.5" ry="4.5" fill="#FFFFFF" opacity="0.58" transform="rotate(-30 35 46)" />
            {/* Crisp snow-white halved bidara */}
            <g transform="translate(76, 70)">
              <circle r="17.5" fill="#22C55E" />
              <circle r="15.2" fill="#FFFDF8" />
              <ellipse cx="0" cy="0" rx="3.2" ry="5" fill="#A16207" />
              <ellipse cx="-5" cy="-5" rx="4" ry="2.2" fill="#FFFFFF" opacity="0.8" transform="rotate(-30 -5 -5)" />
            </g>
          </g>
        );

      // ==================== DEFAULT RICH 3D FALLBACK (for any of the 12 photorealistic fruits if img fails) ====================
      default:
        return (
          <g>
            <path d="M58 28 Q72 16 84 26 Q72 38 58 34 Z" fill={`url(#${uid}-leaf)`} />
            <rect x="55" y="22" width="5" height="12" rx="2.5" fill="#78350F" />
            <circle cx="58" cy="60" r="29" fill={`url(#${uid}-skin)`} />
            <ellipse cx="47" cy="48" rx="9" ry="6" fill="#FFFFFF" opacity="0.55" transform="rotate(-30 47 48)" />
          </g>
        );
    }
  };

  return (
    <div
      className={`flex items-center justify-center rounded-2xl bg-gradient-to-b from-[#FBF4E5] via-[#F9F1E0] to-[#F4E9D2] ${className}`}
      role="img"
      aria-label={`Paparan 3D buah ${fruit.name}`}
    >
      <svg
        viewBox="0 0 116 116"
        className="h-full w-full select-none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          {/* Soft studio depth & key-light drop shadow */}
          <filter
            id={`${uid}-depth`}
            x="-12%"
            y="-12%"
            width="128%"
            height="132%"
          >
            <feDropShadow
              dx="1.5"
              dy="3.2"
              stdDeviation="2.4"
              floodColor="#5C3D1A"
              floodOpacity="0.2"
            />
          </filter>

          {/* Warm studio ambient occlusion ground contact shadow */}
          <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#5C3D1A" stopOpacity="0.28" />
            <stop offset="52%" stopColor="#785832" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#785832" stopOpacity="0" />
          </radialGradient>

          {/* Tight dark contact crease directly under fruit base */}
          <radialGradient id={`${uid}-ao`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3F280E" stopOpacity="0.32" />
            <stop offset="70%" stopColor="#5C3D1A" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#5C3D1A" stopOpacity="0" />
          </radialGradient>

          {/* 3D simple-realistic PBR-inspired skin gradient with softbox specular & warm rim bounce */}
          <radialGradient id={`${uid}-skin`} cx="30%" cy="24%" r="76%" fx="27%" fy="21%">
            <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.68" />
            <stop offset="18%" stopColor={fruit.fallbackColor} />
            <stop offset="68%" stopColor={fruit.accentHex} />
            <stop offset="92%" stopColor={fruit.accentHex} />
            <stop offset="100%" stopColor="#F5E6C8" stopOpacity="0.58" />
          </radialGradient>

          {/* Translucent pearly juicy flesh gradient */}
          <radialGradient id={`${uid}-flesh`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F8F4EA" />
            <stop offset="100%" stopColor="#DED2B8" />
          </radialGradient>

          {/* Sculpted emerald tropical leaf gradient */}
          <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="35%" stopColor="#22C55E" />
            <stop offset="82%" stopColor="#15803D" />
            <stop offset="100%" stopColor="#14532D" />
          </linearGradient>
        </defs>

        {/* Soft studio floor shadow + contact occlusion */}
        <ellipse cx="59" cy="95" rx="40" ry="10.5" fill={`url(#${uid}-shadow)`} />
        <ellipse cx="57" cy="93" rx="26" ry="5.5" fill={`url(#${uid}-ao)`} />

        {/* Individually sculpted 3D fruit artwork with softbox depth */}
        <g filter={`url(#${uid}-depth)`}>{renderFruitBody()}</g>
      </svg>
    </div>
  );
}
