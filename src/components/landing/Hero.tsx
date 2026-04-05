import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DecryptedText from "./DecryptedText";
import RotatingSphere from "./RotatingSphere";
import StatsCounter from "./StatsCounter";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Text content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center lg:text-left"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary font-medium">AI-Powered Attendance</span>
            </motion.div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6">
              <span className="block text-foreground">
                <DecryptedText text="Smart Class" delay={300} />
              </span>
              <span className="block mt-2">
                <span className="relative inline-block">
                  <DecryptedText
                    text="Attendance"
                    className="bg-gradient-to-r from-primary via-cyan-400 to-primary bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x"
                    delay={600}
                  />
                  {/* Glow effect */}
                  <span className="absolute inset-0 bg-gradient-to-r from-primary to-cyan-400 blur-2xl opacity-30 -z-10" />
                </span>
              </span>
            </h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg mx-auto lg:mx-0"
            >
              Revolutionize your classroom with AI-powered face recognition. 
              Track attendance instantly, accurately, and effortlessly.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button
                asChild
                size="lg"
                className="relative group overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground px-8"
              >
                <Link to="/login">
                  <span className="relative z-10 flex items-center gap-2">
                    Get Started
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                  {/* Click spark effect */}
                  <span className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-primary opacity-0 group-active:opacity-100 transition-opacity" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-primary/30 hover:bg-primary/10 hover:border-primary/50"
              >
                <a href="#demo">
                  View Demo
                </a>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="mt-12 grid grid-cols-3 gap-8"
            >
              <StatsCounter end={99} suffix="%" label="Accuracy" delay={1400} />
              <StatsCounter end={30} suffix="ms" label="API Response" delay={1600} />
              <StatsCounter end={10} suffix="K+" label="Comparisons/Sec" delay={1800} />
            </motion.div>
          </motion.div>

          {/* Sphere visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="relative h-[400px] md:h-[500px] lg:h-[600px]"
          >
            <RotatingSphere />
            
            {/* Floating elements */}
            <motion.div
              className="absolute top-10 right-10 p-3 rounded-xl bg-card/80 backdrop-blur-sm border border-primary/20"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-foreground">Live Scanning</span>
              </div>
            </motion.div>

            <motion.div
              className="absolute bottom-20 left-0 p-3 rounded-xl bg-card/80 backdrop-blur-sm border border-primary/20"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              <div className="text-sm">
                <span className="text-muted-foreground">Today's Attendance:</span>
                <span className="ml-2 text-primary font-semibold">94%</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-primary/30 flex items-start justify-center p-2"
        >
          <motion.div className="w-1 h-2 rounded-full bg-primary" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
