import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface DecryptedTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

const DecryptedText = ({ text, className = "", delay = 0 }: DecryptedTextProps) => {
  const [displayText, setDisplayText] = useState(text);
  const [isDecrypting, setIsDecrypting] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(text);
      setIsDecrypting(false);
      return;
    }

    let iteration = 0;
    const totalIterations = text.length * 3;

    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDisplayText(
          text
            .split("")
            .map((char, index) => {
              if (char === " ") return " ";
              if (index < iteration / 3) {
                return text[index];
              }
              return characters[Math.floor(Math.random() * characters.length)];
            })
            .join("")
        );

        iteration++;

        if (iteration >= totalIterations) {
          clearInterval(interval);
          setDisplayText(text);
          setIsDecrypting(false);
        }
      }, 30);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timeout);
  }, [text, delay, prefersReducedMotion]);

  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: delay / 1000 }}
      className={`${className} ${isDecrypting ? "font-mono" : ""}`}
    >
      {displayText}
    </motion.span>
  );
};

export default DecryptedText;
