import { NavLink } from "@/components/NavLink";
import { Home, Users, Music, BookOpen, Map, Award, User, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const Navigation = () => {
  const { signOut } = useAuth();
  const navItems = [
    { to: "/", label: "Αρχική", icon: Home },
    { to: "/volunteerism", label: "Εθελοντισμός", icon: Users },
    { to: "/entertainment", label: "Ψυχαγωγία", icon: Music },
    { to: "/seminars", label: "Σεμινάρια", icon: BookOpen },
    { to: "/map", label: "Χάρτης Πόλης", icon: Map },
    { to: "/rewards", label: "Ανταμοιβές", icon: Award },
    { to: "/profile", label: "Προφίλ", icon: User },
    { to: "/settings", label: "Ρυθμίσεις", icon: Settings },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">Α</span>
            </div>
            <span className="font-bold text-xl text-foreground">Αθήνα Μαζί</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  activeClassName="text-primary bg-secondary font-medium"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="flex items-center space-x-2 px-4 py-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
              <span>Αποσύνδεση</span>
            </Button>
          </div>

          <div className="md:hidden flex items-center space-x-1">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  activeClassName="text-primary bg-secondary"
                >
                  <Icon className="w-5 h-5" />
                </NavLink>
              );
            })}
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="p-2"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
