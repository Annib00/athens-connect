import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Award, Trophy, Star, Gift, Target, Zap, Heart, Medal, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

const Rewards = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [userPoints, setUserPoints] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("profiles")
      .select("points")
      .eq("id", user.id)
      .maybeSingle();

    if (data) {
      setUserPoints(data.points);
    }
  };

  // Badges that unlock at specific point thresholds
  const badges = [
    { name: "Πρώτα Βήματα", icon: Star, pointsRequired: 0, description: "Ολοκλήρωσε την εγγραφή σου" },
    { name: "Ενεργός Πολίτης", icon: Target, pointsRequired: 50, description: "Συγκέντρωσε 50 πόντους" },
    { name: "Ενθουσιώδης", icon: Zap, pointsRequired: 100, description: "Συγκέντρωσε 100 πόντους" },
    { name: "Εθελοντής Καρδιάς", icon: Heart, pointsRequired: 200, description: "Συγκέντρωσε 200 πόντους" },
    { name: "Πρωταθλητής", icon: Trophy, pointsRequired: 300, description: "Συγκέντρωσε 300 πόντους" },
    { name: "Ήρωας της Πόλης", icon: Medal, pointsRequired: 500, description: "Συγκέντρωσε 500 πόντους" },
    { name: "Θρύλος", icon: Award, pointsRequired: 1000, description: "Συγκέντρωσε 1000 πόντους" },
    { name: "Μύθος", icon: Gift, pointsRequired: 2000, description: "Συγκέντρωσε 2000 πόντους" },
  ];

  // Calculate next badge
  const nextBadge = badges.find(badge => badge.pointsRequired > userPoints);
  const pointsToNext = nextBadge ? nextBadge.pointsRequired - userPoints : 0;
  const lastUnlockedBadge = badges.filter(badge => badge.pointsRequired <= userPoints).pop();
  const progressToNext = nextBadge 
    ? ((userPoints - (lastUnlockedBadge?.pointsRequired || 0)) / (nextBadge.pointsRequired - (lastUnlockedBadge?.pointsRequired || 0))) * 100
    : 100;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Ανταμοιβές</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Πόντοι σας</CardTitle>
            <CardDescription>Κερδίστε πόντους συμμετέχοντας σε εκδηλώσεις</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold text-primary mb-4">{userPoints}</div>
            {nextBadge && (
              <>
                <Progress value={progressToNext} className="mb-2 h-3" />
                <p className="text-sm text-muted-foreground">
                  {pointsToNext} πόντοι ακόμα για το σήμα "{nextBadge.name}"
                </p>
              </>
            )}
            {!nextBadge && (
              <p className="text-sm text-success">
                Συγχαρητήρια! Ξεκλειδώσατε όλα τα σήματα! 🎉
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Τα Σήματά σας</CardTitle>
            <CardDescription>Ξεκλειδώστε σήματα συγκεντρώνοντας πόντους</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {badges.map((badge) => {
                const Icon = badge.icon;
                const isUnlocked = userPoints >= badge.pointsRequired;
                
                return (
                  <div
                    key={badge.name}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                      isUnlocked
                        ? "border-primary bg-primary/5"
                        : "border-muted bg-muted/20 opacity-60"
                    }`}
                  >
                    <div
                      className={`relative p-4 rounded-full mb-3 ${
                        isUnlocked ? "bg-primary/10" : "bg-muted"
                      }`}
                    >
                      <Icon
                        className={`w-8 h-8 ${
                          isUnlocked ? "text-primary" : "text-muted-foreground"
                        }`}
                      />
                      {!isUnlocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium text-center mb-1">{badge.name}</p>
                    <p className="text-xs text-muted-foreground text-center mb-2">
                      {badge.description}
                    </p>
                    {isUnlocked ? (
                      <Badge variant="secondary" className="text-xs">
                        Ξεκλειδωμένο
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">
                        {badge.pointsRequired} πόντοι
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Πώς να κερδίσετε πόντους</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Συμμετοχή σε εθελοντική δράση</span>
                <Badge>+50 πόντοι</Badge>
              </li>
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Παρακολούθηση εκδήλωσης</span>
                <Badge>+20 πόντοι</Badge>
              </li>
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Ολοκλήρωση σεμιναρίου</span>
                <Badge>+30 πόντοι</Badge>
              </li>
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Προσκόπηση νέων κατηγοριών</span>
                <Badge>+10 πόντοι</Badge>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Rewards;
