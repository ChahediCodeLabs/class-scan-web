import { motion } from "framer-motion";
import { User } from "lucide-react";

interface ProfileCardProps {
  name: string;
  avatar?: string;
  absences: number;
  lastSeen: string;
  isAbsent?: boolean;
  index?: number;
}

const ProfileCard = ({
  name,
  avatar,
  absences,
  lastSeen,
  isAbsent = false,
  index = 0,
}: ProfileCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className={`relative group cursor-pointer ${
        isAbsent ? "animate-pulse-slow" : ""
      }`}
    >
      {/* Glass card */}
      <div
        className={`relative p-4 rounded-xl backdrop-blur-xl border transition-all duration-300 ${
          isAbsent
            ? "bg-destructive/10 border-destructive/30"
            : "bg-card/50 border-primary/20 hover:border-primary/50"
        }`}
      >
        {/* Electric border animation on hover */}
        <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="absolute inset-0 rounded-xl border-2 border-primary/50 animate-border-glow" />
        </div>

        {/* Glare effect */}
        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
          <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/5 to-transparent group-hover:translate-x-full transition-transform duration-700 skew-x-12" />
        </div>

        <div className="relative flex items-center gap-3">
          {/* Avatar */}
          <div
            className={`relative w-12 h-12 rounded-full overflow-hidden flex items-center justify-center ${
              isAbsent
                ? "bg-destructive/20 ring-2 ring-destructive/50"
                : "bg-primary/20 ring-2 ring-primary/30"
            }`}
          >
            {avatar ? (
              <img src={avatar} alt={name} className="w-full h-full object-cover" />
            ) : (
              <User className={`w-6 h-6 ${isAbsent ? "text-destructive" : "text-primary"}`} />
            )}
            {/* Floating animation */}
            <motion.div
              className="absolute inset-0 rounded-full"
              animate={{
                boxShadow: isAbsent
                  ? ["0 0 0 0 rgba(239, 68, 68, 0)", "0 0 20px 10px rgba(239, 68, 68, 0.1)", "0 0 0 0 rgba(239, 68, 68, 0)"]
                  : ["0 0 0 0 rgba(34, 211, 238, 0)", "0 0 20px 10px rgba(34, 211, 238, 0.1)", "0 0 0 0 rgba(34, 211, 238, 0)"],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-foreground truncate">{name}</h4>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
              <span className={isAbsent ? "text-destructive" : ""}>
                {absences} absences
              </span>
              <span>•</span>
              <span>{lastSeen}</span>
            </div>
          </div>

          {/* Status indicator */}
          <div
            className={`w-3 h-3 rounded-full ${
              isAbsent ? "bg-destructive animate-pulse" : "bg-green-500"
            }`}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileCard;
