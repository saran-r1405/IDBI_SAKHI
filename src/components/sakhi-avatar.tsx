import { motion } from "framer-motion";

export function SakhiAvatar({ speaking = false, size = 220 }: { speaking?: boolean; size?: number }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {/* Aura */}
      <motion.div
        className="absolute inset-0 rounded-full wealth-gradient opacity-30 blur-2xl"
        animate={{ scale: speaking ? [1, 1.15, 1] : [1, 1.05, 1] }}
        transition={{ duration: speaking ? 0.6 : 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        <svg width={size} height={size} viewBox="0 0 220 220">
          <defs>
            <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4d1b5" />
              <stop offset="100%" stopColor="#e2b48f" />
            </linearGradient>
            <linearGradient id="saree" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00843D" />
              <stop offset="100%" stopColor="#0d5c30" />
            </linearGradient>
            <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2b1810" />
              <stop offset="100%" stopColor="#1a0e08" />
            </linearGradient>
          </defs>
          {/* Neck */}
          <rect x="98" y="130" width="24" height="20" fill="url(#skin)" />
          {/* Shoulders / saree */}
          <path d="M40 200 Q110 140 180 200 L180 220 L40 220 Z" fill="url(#saree)" />
          {/* Bindi border on saree */}
          <path d="M40 200 Q110 140 180 200" fill="none" stroke="#f5c518" strokeWidth="2" />
          {/* Hair back */}
          <path d="M60 90 Q110 30 160 90 L160 150 L60 150 Z" fill="url(#hair)" />
          {/* Face */}
          <ellipse cx="110" cy="100" rx="42" ry="52" fill="url(#skin)" />
          {/* Hair front */}
          <path d="M68 78 Q110 40 152 78 Q140 68 110 72 Q80 68 68 78 Z" fill="url(#hair)" />
          {/* Bindi */}
          <circle cx="110" cy="72" r="3" fill="#c2185b" />
          {/* Eyes */}
          <motion.g animate={{ scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.48, 0.5, 0.52, 1] }} style={{ transformOrigin: "110px 100px" }}>
            <ellipse cx="94" cy="100" rx="5" ry="6" fill="#1a0e08" />
            <ellipse cx="126" cy="100" rx="5" ry="6" fill="#1a0e08" />
            <circle cx="95.5" cy="98.5" r="1.5" fill="white" />
            <circle cx="127.5" cy="98.5" r="1.5" fill="white" />
          </motion.g>
          {/* Eyebrows */}
          <path d="M86 90 Q94 86 102 90" fill="none" stroke="#1a0e08" strokeWidth="2" strokeLinecap="round" />
          <path d="M118 90 Q126 86 134 90" fill="none" stroke="#1a0e08" strokeWidth="2" strokeLinecap="round" />
          {/* Nose */}
          <path d="M110 108 Q108 118 110 122 Q112 118 110 108" fill="none" stroke="#c9946f" strokeWidth="1.5" />
          {/* Mouth */}
          <motion.path
            d="M100 130 Q110 136 120 130"
            fill="none" stroke="#a5364c" strokeWidth="2.5" strokeLinecap="round"
            animate={speaking ? { d: ["M100 130 Q110 136 120 130", "M100 130 Q110 140 120 130", "M100 132 Q110 134 120 132"] } : {}}
            transition={{ duration: 0.35, repeat: Infinity }}
          />
          {/* Earrings */}
          <circle cx="68" cy="118" r="3" fill="#f5c518" />
          <circle cx="152" cy="118" r="3" fill="#f5c518" />
        </svg>
      </motion.div>
    </div>
  );
}
