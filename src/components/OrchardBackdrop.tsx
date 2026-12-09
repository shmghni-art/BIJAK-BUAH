export function OrchardBackdrop() {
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
            "linear-gradient(180deg, #BFE9FF 0%, #DEF4FF 34%, #F4FBE9 66%, #E5F4D4 100%)",
        }}
      />

      {/* Soft 3D Glowing Sun Orb in Upper Right */}
      <div
        className="absolute -top-12 right-6 sm:right-16 h-44 w-44 sm:h-60 sm:w-60 rounded-full opacity-90"
        style={{
          background:
            "radial-gradient(circle at 38% 36%, #FFFDF0 0%, #FFE885 38%, rgba(255, 224, 114, 0.35) 68%, rgba(255, 224, 114, 0) 100%)",
        }}
      />

      {/* Sculpted 3D Puffy Cartoon Clouds */}
      <svg
        viewBox="0 0 1440 320"
        className="absolute top-12 left-0 w-full h-auto opacity-90 animate-float-cloud"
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

        {/* Center-Right Cloud */}
        <g transform="translate(940, 58) scale(0.92)">
          <ellipse cx="100" cy="54" rx="74" ry="26" fill="url(#cloud3d)" />
          <circle cx="64" cy="42" r="28" fill="url(#cloud3d)" />
          <circle cx="108" cy="30" r="36" fill="url(#cloud3d)" />
          <circle cx="146" cy="46" r="24" fill="url(#cloud3d)" />
        </g>

        {/* Distant Small Cloud */}
        <g transform="translate(520, 18) scale(0.65)">
          <ellipse cx="95" cy="52" rx="68" ry="24" fill="url(#cloud3d)" />
          <circle cx="70" cy="38" r="28" fill="url(#cloud3d)" />
          <circle cx="110" cy="32" r="32" fill="url(#cloud3d)" />
        </g>
      </svg>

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

        {/* Stylized 3D Background Orchard Trees (Left & Right Framing) */}
        <g transform="translate(76, 86)" opacity="0.9">
          <rect x="34" y="64" width="16" height="44" rx="7" fill="#8C5828" />
          <circle cx="42" cy="48" r="34" fill="url(#canopy3d)" />
          <circle cx="22" cy="56" r="22" fill="url(#canopy3d)" />
          <circle cx="62" cy="58" r="22" fill="url(#canopy3d)" />
        </g>

        <g transform="translate(1280, 74) scale(1.06)" opacity="0.9">
          <rect x="34" y="64" width="16" height="46" rx="7" fill="#8C5828" />
          <circle cx="42" cy="46" r="35" fill="url(#canopy3d)" />
          <circle cx="20" cy="56" r="23" fill="url(#canopy3d)" />
          <circle cx="64" cy="56" r="23" fill="url(#canopy3d)" />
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
      </svg>
    </div>
  );
}
