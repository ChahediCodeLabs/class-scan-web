import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

interface StatsCounterProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  label: string;
  delay?: number;
}

const StatsCounter = ({
  end,
  duration = 2,
  suffix = "",
  prefix = "",
  label,
  delay = 0,
}: StatsCounterProps) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isInView) return;

    if (prefersReducedMotion) {
      setCount(end);
      return;
    }

    const timeout = setTimeout(() => {
      let startTime: number;
      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        setCount(Math.floor(easeOutQuart * end));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }, delay);

    return () => clearTimeout(timeout);
  }, [isInView, end, duration, delay, prefersReducedMotion]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: delay / 1000 }}
      className="text-center"
    >
      <div className="relative">
        <span className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
          {prefix}
          {count.toLocaleString()}
          {suffix}
        </span>
        {/* Glow effect */}
        <div className="absolute inset-0 text-4xl md:text-5xl lg:text-6xl font-bold text-primary blur-2xl opacity-30">
          {prefix}
          {count.toLocaleString()}
          {suffix}
        </div>
      </div>
      <p className="mt-2 text-muted-foreground text-sm md:text-base">{label}</p>
    </motion.div>
  );
};

export default StatsCounter;
