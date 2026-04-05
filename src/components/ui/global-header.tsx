import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ui/theme-toggle";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

export default function GlobalHeader() {
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (err: any) {
      toast.error("Failed to sign out");
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      <ThemeToggle />
      {currentUser ? (
        <Button variant="outline" onClick={handleSignOut} className="hidden sm:inline-flex">
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      ) : null}
    </div>
  );
}
