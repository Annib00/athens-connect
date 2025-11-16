import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Award, Trophy, Star, Gift, Target, Zap, Heart, Medal, Lock, CreditCard, Ticket, MapPin, Building2 } from "lucide-react";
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

        <Card className="mb-8 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <CreditCard className="w-8 h-8 text-primary" />
              <CardTitle>Athens City Card</CardTitle>
            </div>
            <CardDescription>
              Οι πόντοι σας μετατρέπονται σε Athens City Card
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-foreground">
                Η Athens City Card σας προσφέρει πρόσβαση σε όλα τα μουσεία, αξιοθέατα και δραστηριότητες της πόλης με μία μόνο κάρτα!
              </p>
              
              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <Ticket className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Προτεραιότητα Εισόδου</h4>
                    <p className="text-sm text-muted-foreground">
                      Ακρόπολη, Παρθενώνας, Μουσείο Ακρόπολης και άλλα μουσεία
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Hop-on Hop-off Bus</h4>
                    <p className="text-sm text-muted-foreground">
                      Ξενάγηση στην πόλη με το τουριστικό λεωφορείο
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <Building2 className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Κρουαζιέρα Ημέρας</h4>
                    <p className="text-sm text-muted-foreground">
                      Ύδρα, Πόρος και Αίγινα (κατά τη θερινή περίοδο)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/10">
                  <Gift className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Ευέλικτη Διάρκεια</h4>
                    <p className="text-sm text-muted-foreground">
                      Διαθέσιμη για 1 έως 6 ημέρες
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-accent/50 border border-accent">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Πώς να εξαργυρώσετε τους πόντους σας
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Κάθε 100 πόντοι αντιστοιχούν σε 1 ημέρα Athens City Card. Μόλις συγκεντρώσετε αρκετούς πόντους, επικοινωνήστε με το δήμο για να λάβετε την κάρτα σας.
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-sm">
                    100 πόντοι = 1 ημέρα
                  </Badge>
                  <Badge variant="secondary" className="text-sm">
                    300 πόντοι = 3 ημέρες
                  </Badge>
                  <Badge variant="secondary" className="text-sm">
                    600 πόντοι = 6 ημέρες
                  </Badge>
                </div>
              </div>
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
                <Badge>+40 πόντοι</Badge>
              </li>
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Παρακολούθηση εκδήλωσης ψυχαγωγίας</span>
                <Badge>+20 πόντοι</Badge>
              </li>
              <li className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span>Ολοκλήρωση σεμιναρίου</span>
                <Badge>+30 πόντοι</Badge>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Rewards;
