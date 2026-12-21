interface OrchardBackdropProps {
  isHomeScreen?: boolean;
}

export function OrchardBackdrop({
  isHomeScreen = false,
}: OrchardBackdropProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Warm Sunlit Sky-to-Meadow Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #B5E6FF 0%, #D9F3FF 34%, #F3FBE8 66%, #E2F3CE 100%)",
        }}
      />

      {/* Soft Pastel Storybook Rainbow Arc (Home Screen Only) */}
      {isHomeScreen && (
        <svg
          viewBox="0 0 1200 420"
          className="absolute -top-6 left-1/2 -translate-x-1/2 w-[115%] max-w-[1480px] h-auto opacity-55"
          fill="none"
          preserveAspectRatio="xMidYMin meet"
        >
          <path
            d="M120 420 A480 380 0 0 1 1080 420"
            stroke="#FDA4AF"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M144 420 A456 358 0 0 1 1056 420"
            stroke="#FCD34D"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.48"
          />
          <path
            d="M168 420 A432 336 0 0 1 1032 420"
            stroke="#86EFAC"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M192 420 A408 314 0 0 1 1008 420"
            stroke="#93C5FD"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.42"
          />
        </svg>
      )}

      {/* Glowing Cartoon Sun in Upper Right (with Spinning Rays & Happy Smile on Home Screen) */}
      <div className="absolute -top-10 right-4 sm:right-14 h-44 w-44 sm:h-60 sm:w-60 flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full ${
            isHomeScreen ? "animate-sun-pulse" : "opacity-90"
          }`}
          style={{
            background:
              "radial-gradient(circle at 42% 40%, #FFFDF0 0%, #FFE885 40%, rgba(255, 224, 114, 0.36) 70%, rgba(255, 224, 114, 0) 100%)",
          }}
        />
        {isHomeScreen && (
          <svg
            viewBox="0 0 200 200"
            className="relative h-36 w-36 sm:h-48 sm:w-48"
            fill="none"
          >
            {/* Rotating Golden Sunbeams */}
            <g
              className="animate-sun-spin"
              style={{ transformOrigin: "100px 100px" }}
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <rect
                  key={idx}
                  x="95"
                  y="14"
                  width="10"
                  height="24"
                  rx="5"
                  fill="#FBBF24"
                  opacity="0.72"
                  transform={`rotate(${idx * 30} 100 100)`}
                />
              ))}
            </g>
            {/* Warm Smiling Sun Core */}
            <circle cx="100" cy="100" r="46" fill="#FDE047" />
            <circle cx="94" cy="92" r="38" fill="#FEF08A" opacity="0.65" />
            {/* Friendly Eyes & Smile */}
            <path
              d="M82 95 Q86 89 90 95"
              stroke="#92400E"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M110 95 Q114 89 118 95"
              stroke="#92400E"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="77" cy="104" r="5" fill="#FB923C" opacity="0.55" />
            <circle cx="123" cy="104" r="5" fill="#FB923C" opacity="0.55" />
            <path
              d="M90 107 Q100 118 110 107"
              stroke="#92400E"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Sculpted 3D Puffy Cartoon Clouds — Layer 1 (Slow Drift) */}
      <svg
        viewBox="0 0 1440 320"
        className={`absolute top-12 left-0 w-full h-auto opacity-90 ${
          isHomeScreen ? "animate-cloud-drift-slow" : "animate-float-cloud"
        }`}
        fill="none"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="cloud3d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F5FAFF" />
            <stop offset="100%" stopColor="#DCEEFB" />
          </linearGradient>
        </defs>

        {/* Left Cloud */}
        <g transform="translate(80, 32)">
          <ellipse cx="95" cy="52" rx="68" ry="26" fill="url(#cloud3d)" />
          <circle cx="62" cy="40" r="28" fill="url(#cloud3d)" />
          <circle cx="102" cy="30" r="35" fill="url(#cloud3d)" />
          <circle cx="138" cy="44" r="24" fill="url(#cloud3d)" />
        </g>

        {/* Distant Small Cloud */}
        <g transform="translate(520, 18) scale(0.65)">
          <ellipse cx="95" cy="52" rx="68" ry="24" fill="url(#cloud3d)" />
          <circle cx="70" cy="38" r="28" fill="url(#cloud3d)" />
          <circle cx="110" cy="32" r="32" fill="url(#cloud3d)" />
        </g>
      </svg>

      {/* Sculpted 3D Puffy Cartoon Clouds — Layer 2 (Parallax Counter-Drift on Home Screen) */}
      <svg
        viewBox="0 0 1440 320"
        className={`absolute top-16 left-0 w-full h-auto opacity-85 ${
          isHomeScreen ? "animate-cloud-drift-mid" : "animate-float-cloud"
        }`}
        fill="none"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <linearGradient id="cloud3dFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="75%" stopColor="#F7FBFF" />
            <stop offset="100%" stopColor="#D7ECFA" />
          </linearGradient>
        </defs>

        {/* Center-Right Cloud */}
        <g transform="translate(940, 52) scale(0.92)">
          <ellipse cx="100" cy="54" rx="74" ry="26" fill="url(#cloud3dFront)" />
          <circle cx="64" cy="42" r="28" fill="url(#cloud3dFront)" />
          <circle cx="108" cy="30" r="36" fill="url(#cloud3dFront)" />
          <circle cx="146" cy="46" r="24" fill="url(#cloud3dFront)" />
        </g>

        {isHomeScreen && (
          <g transform="translate(270, 96) scale(0.56)">
            <ellipse cx="95" cy="52" rx="66" ry="22" fill="url(#cloud3dFront)" />
            <circle cx="68" cy="38" r="26" fill="url(#cloud3dFront)" />
            <circle cx="108" cy="32" r="30" fill="url(#cloud3dFront)" />
          </g>
        )}
      </svg>

      {/* Friendly Fluttering Orchard Butterflies & Drifting Leaves (Home Screen Only) */}
      {isHomeScreen && (
        <>
          {/* Butterfly 1 — Monarch Gold/Orange (Upper Left) */}
          <div className="absolute top-[16%] left-[5%] sm:left-[9%] animate-butterfly-1">
            <svg
              viewBox="0 0 64 52"
              className="h-9 w-11 sm:h-11 sm:w-14 drop-shadow-xs"
              fill="none"
            >
              <g className="animate-wing-flap">
                <ellipse
                  cx="18"
                  cy="20"
                  rx="14"
                  ry="11"
                  transform="rotate(-18 18 20)"
                  fill="#FB923C"
                />
                <ellipse
                  cx="20"
                  cy="34"
                  rx="10"
                  ry="8"
                  transform="rotate(14 20 34)"
                  fill="#FBBF24"
                />
                <circle cx="15" cy="18" r="3.5" fill="#FEF08A" />
                <ellipse
                  cx="46"
                  cy="20"
                  rx="14"
                  ry="11"
                  transform="rotate(18 46 20)"
                  fill="#FB923C"
                />
                <ellipse
                  cx="44"
                  cy="34"
                  rx="10"
                  ry="8"
                  transform="rotate(-14 44 34)"
                  fill="#FBBF24"
                />
                <circle cx="49" cy="18" r="3.5" fill="#FEF08A" />
              </g>
              <rect x="29.5" y="15" width="5" height="23" rx="2.5" fill="#78350F" />
              <path
                d="M31 15 Q26 7 22 8"
                stroke="#78350F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M33 15 Q38 7 42 8"
                stroke="#78350F"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Butterfly 2 — Sky Blue & Berry Pink (Upper Right) */}
          <div className="hidden sm:block absolute top-[22%] right-[8%] animate-butterfly-2">
            <svg
              viewBox="0 0 64 52"
              className="h-9 w-11 drop-shadow-xs"
              fill="none"
            >
              <g className="animate-wing-flap">
                <ellipse
                  cx="18"
                  cy="20"
                  rx="13"
                  ry="10"
                  transform="rotate(-18 18 20)"
                  fill="#38BDF8"
                />
                <ellipse
                  cx="20"
                  cy="33"
                  rx="9.5"
                  ry="7.5"
                  transform="rotate(14 20 33)"
                  fill="#F472B6"
                />
                <circle cx="16" cy="19" r="3" fill="#E0F2FE" />
                <ellipse
                  cx="46"
                  cy="20"
                  rx="13"
                  ry="10"
                  transform="rotate(18 46 20)"
                  fill="#38BDF8"
                />
                <ellipse
                  cx="44"
                  cy="33"
                  rx="9.5"
                  ry="7.5"
                  transform="rotate(-14 44 33)"
                  fill="#F472B6"
                />
                <circle cx="48" cy="19" r="3" fill="#E0F2FE" />
              </g>
              <rect x="29.5" y="15" width="5" height="22" rx="2.5" fill="#312E81" />
              <path
                d="M31 15 Q27 8 23 9"
                stroke="#312E81"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M33 15 Q37 8 41 9"
                stroke="#312E81"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Gently Gliding Tropical Orchard Birds */}
          <div className="absolute top-[11%] left-0 animate-bird-glide">
            <svg
              viewBox="0 0 48 24"
              className="h-5 w-9 sm:h-6 sm:w-11 opacity-80"
              fill="none"
            >
              <g className="animate-wing-flap">
                <path
                  d="M4 15 Q14 4 24 13 Q34 4 44 15"
                  stroke="#0369A1"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </svg>
          </div>
          <div className="hidden sm:block absolute top-[15%] left-0 animate-bird-glide-delay">
            <svg
              viewBox="0 0 48 24"
              className="h-4 w-8 opacity-65"
              fill="none"
            >
              <g className="animate-wing-flap">
                <path
                  d="M4 15 Q14 4 24 13 Q34 4 44 15"
                  stroke="#0284C7"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </svg>
          </div>

          {/* Cute Friendly Hovering Bumblebee near Meadow */}
          <div className="hidden lg:block absolute bottom-[22%] left-[3%] animate-bee-hover">
            <svg
              viewBox="0 0 48 40"
              className="h-8 w-9 drop-shadow-xs"
              fill="none"
            >
              <g className="animate-wing-flap">
                <ellipse
                  cx="20"
                  cy="12"
                  rx="7"
                  ry="5"
                  transform="rotate(-15 20 12)"
                  fill="#E0F2FE"
                  opacity="0.9"
                />
                <ellipse
                  cx="28"
                  cy="12"
                  rx="7"
                  ry="5"
                  transform="rotate(15 28 12)"
                  fill="#E0F2FE"
                  opacity="0.9"
                />
              </g>
              <ellipse cx="24" cy="23" rx="12" ry="9" fill="#FACC15" />
              <path
                d="M19 14.8 V31.2 M25 14.2 V31.8"
                stroke="#422006"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="31" cy="21" r="1.8" fill="#422006" />
              <path
                d="M29.5 25 Q32 27 34 25"
                stroke="#422006"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Gently Drifting Orchard Leaves */}
          <svg
            viewBox="0 0 32 32"
            className="hidden md:block absolute top-[32%] left-[4%] h-6 w-6 animate-leaf-drift-1"
            fill="none"
          >
            <path
              d="M6 22 C8 10, 18 6, 26 8 C24 18, 16 25, 6 22 Z"
              fill="#4ADE80"
            />
            <path
              d="M7 21 C13 17, 19 13, 24 9"
              stroke="#15803D"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 32 32"
            className="hidden md:block absolute top-[28%] right-[4%] h-5 w-5 animate-leaf-drift-2"
            fill="none"
          >
            <path
              d="M6 22 C8 10, 18 6, 26 8 C24 18, 16 25, 6 22 Z"
              fill="#86EFAC"
            />
            <path
              d="M7 21 C13 17, 19 13, 24 9"
              stroke="#16A34A"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}

      {/* Layered 3D Rolling Tropical Orchard Hills */}
      <svg
        viewBox="0 0 1440 360"
        className="absolute bottom-0 left-0 w-full h-[38vh] min-h-[210px] max-h-[340px]"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E586" />
            <stop offset="100%" stopColor="#8CC95B" />
          </linearGradient>
          <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94D45C" />
            <stop offset="55%" stopColor="#6BB83D" />
            <stop offset="100%" stopColor="#50992B" />
          </linearGradient>
          <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#77C446" />
            <stop offset="45%" stopColor="#52A32F" />
            <stop offset="100%" stopColor="#3B8220" />
          </linearGradient>
          <linearGradient id="canopy3d" x1="0.3" y1="0.1" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#8CE05B" />
            <stop offset="60%" stopColor="#4FA532" />
            <stop offset="100%" stopColor="#2F751E" />
          </linearGradient>
        </defs>

        {/* Distant Rolling Hill */}
        <path
          d="M0 155 C260 80, 520 95, 760 145 C1030 200, 1250 110, 1440 135 L1440 360 L0 360 Z"
          fill="url(#hillFar)"
        />

        {/* Stylized 3D Background Orchard Trees (Left & Right Framing with Swaying Canopy + Hanging Fruits on Home) */}
        <g transform="translate(76, 86)" opacity="0.95">
          <g className={isHomeScreen ? "animate-tree-sway" : undefined}>
            <rect x="34" y="64" width="16" height="44" rx="7" fill="#8C5828" />
            <circle cx="42" cy="48" r="34" fill="url(#canopy3d)" />
            <circle cx="22" cy="56" r="22" fill="url(#canopy3d)" />
            <circle cx="62" cy="58" r="22" fill="url(#canopy3d)" />
            {isHomeScreen && (
              <>
                <circle cx="28" cy="46" r="5" fill="#FACC15" />
                <circle cx="54" cy="42" r="5" fill="#FB923C" />
                <circle cx="44" cy="62" r="4.5" fill="#EF4444" />
              </>
            )}
          </g>
        </g>

        <g transform="translate(1280, 74) scale(1.06)" opacity="0.95">
          <g className={isHomeScreen ? "animate-tree-sway-alt" : undefined}>
            <rect x="34" y="64" width="16" height="46" rx="7" fill="#8C5828" />
            <circle cx="42" cy="46" r="35" fill="url(#canopy3d)" />
            <circle cx="20" cy="56" r="23" fill="url(#canopy3d)" />
            <circle cx="64" cy="56" r="23" fill="url(#canopy3d)" />
            {isHomeScreen && (
              <>
                <circle cx="30" cy="44" r="5" fill="#EF4444" />
                <circle cx="52" cy="52" r="5" fill="#FACC15" />
                <circle cx="40" cy="30" r="4.5" fill="#FB923C" />
              </>
            )}
          </g>
        </g>

        {/* Mid Rolling Hill */}
        <path
          d="M0 215 C320 140, 620 235, 960 175 C1190 135, 1340 170, 1440 195 L1440 360 L0 360 Z"
          fill="url(#hillMid)"
        />

        {/* Foreground Sunlit Meadow Rim */}
        <path
          d="M0 268 C390 218, 760 295, 1140 245 C1280 228, 1370 238, 1440 250 L1440 360 L0 360 Z"
          fill="url(#hillFront)"
        />

        {/* Tiny Meadow Wildflowers on Home Screen */}
        {isHomeScreen && (
          <g opacity="0.9">
            <circle cx="160" cy="296" r="4.5" fill="#FEF08A" />
            <circle cx="160" cy="296" r="2" fill="#F97316" />
            <circle cx="340" cy="274" r="4.5" fill="#FFFFFF" />
            <circle cx="340" cy="274" r="2" fill="#FACC15" />
            <circle cx="1110" cy="282" r="4.5" fill="#FBCFE8" />
            <circle cx="1110" cy="282" r="2" fill="#F59E0B" />
            <circle cx="1290" cy="270" r="4.5" fill="#FEF08A" />
            <circle cx="1290" cy="270" r="2" fill="#EF4444" />
          </g>
        )}
      </svg>
    </div>
  );
}
