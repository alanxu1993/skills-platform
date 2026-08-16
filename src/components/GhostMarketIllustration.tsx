"use client";

export function GhostMarketIllustration() {
  return (
    <div className="flex justify-center mb-6 overflow-hidden">
      <svg
        width="500"
        height="130"
        viewBox="0 0 500 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ maxWidth: "100%", height: "auto" }}
      >
        {/* 摊位 1 - 小帐篷 */}
        <g transform="translate(30, 55)">
          <path d="M0 50 L20 10 L40 50" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="0" y1="50" x2="40" y2="50" stroke="#1A1C20" strokeWidth="2.5" />
          <rect x="8" y="25" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="24" y="25" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="8" y="36" width="24" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
        </g>

        {/* 摊位 2 - 方桌 */}
        <g transform="translate(120, 60)">
          <rect x="0" y="0" width="50" height="35" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="0" y1="10" x2="50" y2="10" stroke="#1A1C20" strokeWidth="2" />
          <rect x="8" y="15" width="10" height="7" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="22" y="15" width="10" height="7" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="36" y="15" width="10" height="7" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="8" y="25" width="34" height="7" stroke="#1A1C20" strokeWidth="2" fill="none" />
        </g>

        {/* 摊位 3 - 遮阳棚 */}
        <g transform="translate(220, 50)">
          <path d="M0 10 Q30 -5 60 10" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="5" y1="10" x2="5" y2="45" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="55" y1="10" x2="55" y2="45" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="5" y1="45" x2="55" y2="45" stroke="#1A1C20" strokeWidth="2.5" />
          <rect x="12" y="18" width="12" height="10" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="28" y="18" width="12" height="10" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="12" y="30" width="36" height="10" stroke="#1A1C20" strokeWidth="2" fill="none" />
        </g>

        {/* 摊位 4 - 小推车 */}
        <g transform="translate(330, 60)">
          <rect x="0" y="0" width="45" height="35" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="10" cy="38" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="35" cy="38" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="5" y1="0" x2="5" y2="-10" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="40" y1="0" x2="40" y2="-10" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="5" y1="-10" x2="40" y2="-10" stroke="#1A1C20" strokeWidth="2.5" />
          <rect x="10" y="8" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="22" y="8" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="16" y="18" width="14" height="10" stroke="#1A1C20" strokeWidth="2" fill="none" />
        </g>

        {/* 摊位 5 - 小圆桌 */}
        <g transform="translate(420, 65)">
          <ellipse cx="25" cy="5" rx="25" ry="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="15" y1="5" x2="15" y2="30" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="35" y1="5" x2="35" y2="30" stroke="#1A1C20" strokeWidth="2.5" />
          <rect x="8" y="12" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="20" y="12" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
          <rect x="32" y="12" width="8" height="8" stroke="#1A1C20" strokeWidth="2" fill="none" />
        </g>

        {/* 可爱黑色幽灵 - 在地面走, 从左到右 */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            from="-60 85"
            to="520 85"
            dur="8s"
            repeatCount="indefinite"
          />
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 0; 0 -5; 0 0"
              dur="2s"
              repeatCount="indefinite"
            />
            {/* 幽灵身体 - 大圆顶 + 波浪下摆 */}
            <path d="M-18 2
                     C-18 -22 -12 -36 0 -38
                     C12 -36 18 -22 18 2
                     C18 6 16 10 14 6
                     C12 2 10 10 8 6
                     C6 2 4 10 2 6
                     C0 2 -2 10 -4 6
                     C-6 2 -8 10 -10 6
                     C-12 2 -14 10 -16 6
                     C-18 2 -18 10 -18 6 Z"
                  fill="#1A1C20" />
            {/* 白色圆眼点 */}
            <circle cx="-7" cy="-17" r="3.5" fill="white" />
            <circle cx="7" cy="-17" r="3.5" fill="white" />
          </g>
        </g>
      </svg>
    </div>
  );
}
