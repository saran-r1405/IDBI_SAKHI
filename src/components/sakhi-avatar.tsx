import { motion } from "framer-motion";

export function SakhiAvatar({ speaking = false, size = 220 }: { speaking?: boolean; size?: number }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {/* Aura */}
      <motion.div
        className="absolute inset-0 rounded-full wealth-gradient opacity-30 blur-xl will-change-transform"
        animate={{ scale: speaking ? [1, 1.15, 1] : [1, 1.05, 1] }}
        transition={{ duration: speaking ? 0.6 : 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        animate={{ y: speaking ? [0, -4, 0] : [0, -2, 0] }}
        transition={{ duration: speaking ? 1.5 : 3.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative rounded-full overflow-hidden border-4 border-primary/20 shadow-xl"
        style={{ width: size * 0.9, height: size * 0.9 }}
      >
        <img 
          src="/sakhi_avatar.png" 
          alt="IDBI Sakhi AI Avatar" 
          className="w-full h-full object-cover"
        />
      </motion.div>
    </div>
  );
}
