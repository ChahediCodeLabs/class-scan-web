import { motion, useReducedMotion } from "framer-motion";

const GridBackground = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Base grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(34, 211, 238, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 211, 238, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Scan line effect */}
      {!prefersReducedMotion && (
        <motion.div
          className="absolute left-0 right-0 h-32 bg-gradient-to-b from-transparent via-primary/10 to-transparent"
          initial={{ top: "-10%" }}
          animate={{ top: "110%" }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      )}

      {/* Vertical scan lines */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/40 to-transparent"
            initial={{ left: "0%" }}
            animate={{ left: "100%" }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          <motion.div
            className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent"
            initial={{ left: "100%" }}
            animate={{ left: "0%" }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear",
              delay: 3,
            }}
          />
        </>
      )}

      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-primary/30" />
      <div className="absolute top-0 right-0 w-32 h-32 border-r-2 border-t-2 border-primary/30" />
      <div className="absolute bottom-0 left-0 w-32 h-32 border-l-2 border-b-2 border-primary/30" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-primary/30" />

      {/* Ambient light beams */}
      <div className="absolute top-1/4 -left-1/4 w-1/2 h-96 bg-primary/5 blur-3xl rotate-45" />
      <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-96 bg-cyan-500/5 blur-3xl -rotate-45" />
    </div>
  );
};

export default GridBackground;
