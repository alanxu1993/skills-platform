export function PromptHeroIllustration() {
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
        {/* 对话气泡 */}
        <path
          d="M70 18 h250 q20 0 20 20 v38 q0 20 -20 20 h-30 l-18 20 v-20 h-202 q-20 0 -20 -20 v-38 q0 -20 20 -20 z"
          stroke="#1A1C20"
          strokeWidth="2.5"
        />
        {/* 气泡内文字行 */}
        <line x1="100" y1="45" x2="310" y2="45" stroke="#1A1C20" strokeWidth="2" />
        <line x1="100" y1="59" x2="272" y2="59" stroke="#1A1C20" strokeWidth="2" />
        <line x1="100" y1="73" x2="230" y2="73" stroke="#1A1C20" strokeWidth="2" />
        {/* 小机器人（轻微上下浮动） */}
        <g transform="translate(420, 28)">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="420 28; 420 23; 420 28"
            dur="3s"
            repeatCount="indefinite"
          />
          <rect x="0" y="0" width="58" height="48" rx="8" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="19" cy="19" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <circle cx="39" cy="19" r="5" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <path d="M19 33 q10 7 20 0" stroke="#1A1C20" strokeWidth="2.5" fill="none" />
          <line x1="10" y1="48" x2="10" y2="62" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="48" y1="48" x2="48" y2="62" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="8" y1="-8" x2="8" y2="-16" stroke="#1A1C20" strokeWidth="2.5" />
          <line x1="2" y1="-12" x2="14" y2="-12" stroke="#1A1C20" strokeWidth="2.5" />
        </g>
        {/* 装饰点 */}
        <circle cx="395" cy="95" r="4" fill="#1A1C20" />
        <circle cx="452" cy="78" r="3" fill="#1A1C20" />
        <circle cx="368" cy="66" r="3" fill="#1A1C20" />
      </svg>
    </div>
  );
}
