import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

const RotatingSphere = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let rotation = 0;

    const points: { x: number; y: number; z: number }[] = [];
    const numPoints = 200;

    // Generate points on sphere surface
    for (let i = 0; i < numPoints; i++) {
      const phi = Math.acos(-1 + (2 * i) / numPoints);
      const theta = Math.sqrt(numPoints * Math.PI) * phi;
      points.push({
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(phi),
      });
    }

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.35;

      ctx.clearRect(0, 0, width, height);

      // Draw glow
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.5);
      gradient.addColorStop(0, "rgba(34, 211, 238, 0.15)");
      gradient.addColorStop(0.5, "rgba(34, 211, 238, 0.05)");
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Sort points by z-depth for proper rendering
      const rotatedPoints = points
        .map((p) => {
          const cosR = Math.cos(rotation);
          const sinR = Math.sin(rotation);
          const x = p.x * cosR - p.z * sinR;
          const z = p.x * sinR + p.z * cosR;
          const y = p.y;
          return { x, y, z };
        })
        .sort((a, b) => a.z - b.z);

      // Draw connection lines
      ctx.strokeStyle = "rgba(34, 211, 238, 0.1)";
      ctx.lineWidth = 0.5;
      rotatedPoints.forEach((p1, i) => {
        rotatedPoints.slice(i + 1, i + 4).forEach((p2) => {
          const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
          if (dist < 0.5) {
            ctx.beginPath();
            ctx.moveTo(centerX + p1.x * radius, centerY + p1.y * radius);
            ctx.lineTo(centerX + p2.x * radius, centerY + p2.y * radius);
            ctx.stroke();
          }
        });
      });

      // Draw points
      rotatedPoints.forEach((p) => {
        const scale = (p.z + 1.5) / 2.5;
        const alpha = 0.3 + scale * 0.7;
        const size = 1 + scale * 2;

        ctx.beginPath();
        ctx.arc(centerX + p.x * radius, centerY + p.y * radius, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
        ctx.fill();

        // Add glow to front points
        if (p.z > 0.5) {
          ctx.beginPath();
          ctx.arc(centerX + p.x * radius, centerY + p.y * radius, size * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${alpha * 0.2})`;
          ctx.fill();
        }
      });

      // Draw orbital ring
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radius * 1.2, radius * 0.3, rotation * 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.3)";
      ctx.lineWidth = 1;
      ctx.stroke();

      rotation += 0.005;
      animationId = requestAnimationFrame(render);
    };

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resize();
    window.addEventListener("resize", resize);
    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
        <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-primary/30 to-cyan-500/30 border border-primary/50" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, delay: 0.5 }}
      className="relative w-full h-full"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full" style={{ width: "100%", height: "100%" }} />
      {/* Ambient glow */}
      <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full scale-75 pointer-events-none" />
    </motion.div>
  );
};

export default RotatingSphere;
