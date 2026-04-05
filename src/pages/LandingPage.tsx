import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import StatsCounter from "@/components/landing/StatsCounter";
import Footer from "@/components/landing/Footer";
import GridBackground from "@/components/landing/GridBackground";
import ParticleOverlay from "@/components/landing/ParticleOverlay";
import { motion } from "framer-motion";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Background layers */}
      <GridBackground />
      <ParticleOverlay />

      {/* Content */}
      <Navbar />
      
      <main>
        <Hero />

        {/* CTA Section */}
        <section className="py-20 md:py-32 relative">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/20 via-card to-cyan-500/20 border border-primary/30 overflow-hidden"
            >
              {/* Glow effects */}
              <div className="absolute top-0 left-1/4 w-1/2 h-32 bg-primary/30 blur-3xl" />
              <div className="absolute bottom-0 right-1/4 w-1/2 h-32 bg-cyan-500/30 blur-3xl" />

              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
                  Ready to Transform Attendance?
                </h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                  Start using AI-powered face recognition today. No credit card required.
                </p>
                <motion.a
                  href="/login"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
                >
                  Get Started Free
                  <span className="text-xl">→</span>
                </motion.a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
