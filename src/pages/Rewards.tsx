import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  Trophy,
  Star,
  Gift,
  Target,
  Zap,
  Heart,
  Medal,
  Lock,
  CreditCard,
  Ticket,
  MapPin,
  Building2,
} from "lucide-react";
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

    const { data } = await supabase.from("profiles").select("points").eq("id", user.id).maybeSingle();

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
  const nextBadge = badges.find((badge) => badge.pointsRequired > userPoints);
  const pointsToNext = nextBadge ? nextBadge.pointsRequired - userPoints : 0;
  const lastUnlockedBadge = badges.filter((badge) => badge.pointsRequired <= userPoints).pop();
  const progressToNext = nextBadge
    ? ((userPoints - (lastUnlockedBadge?.pointsRequired || 0)) /
        (nextBadge.pointsRequired - (lastUnlockedBadge?.pointsRequired || 0))) *
      100
    : 100;

  return (

        <Card className="mb-8 border-2 border-vibrant-orange/30 bg-gradient-to-br from-background to-vibrant-orange/5">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <CreditCard className="w-8 h-8 text-vibrant-orange" />
              <CardTitle className="text-vibrant-orange">Athens City Card</CardTitle>
            </div>
            <CardDescription>Οι πόντοι σας μετατρέπονται σε Athens City Card</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-foreground">
                Η Athens City Card σας προσφέρει πρόσβαση σε όλα τα μουσεία, αξιοθέατα και δραστηριότητες της πόλης με
                μία μόνο κάρτα!
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-teal/10 border border-vibrant-teal/20">
                  <Ticket className="w-5 h-5 text-vibrant-teal mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Προτεραιότητα Εισόδου</h4>
                    <p className="text-sm text-muted-foreground">
                      Ακρόπολη, Παρθενώνας, Μουσείο Ακρόπολης και άλλα μουσεία
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-purple/10 border border-vibrant-purple/20">
                  <MapPin className="w-5 h-5 text-vibrant-purple mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Hop-on Hop-off Bus</h4>
                    <p className="text-sm text-muted-foreground">Ξενάγηση στην πόλη με το τουριστικό λεωφορείο</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-orange/10 border border-vibrant-orange/20">
                  <Building2 className="w-5 h-5 text-vibrant-orange mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Κρουαζιέρα Ημέρας</h4>
                    <p className="text-sm text-muted-foreground">Ύδρα, Πόρος και Αίγινα (κατά τη θερινή περίοδο)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/10 border border-accent/20">
                  <Gift className="w-5 h-5 text-accent mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Ευέλικτη Διάρκεια</h4>
                    <p className="text-sm text-muted-foreground">Διαθέσιμη για 1 έως 6 ημέρες</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gradient-to-r from-vibrant-yellow/20 to-vibrant-orange/20 border-2 border-vibrant-yellow/30">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5 text-vibrant-orange" />
                  Πώς να εξαργυρώσετε τους πόντους σας
                </h4>
                <p className="text-sm text-foreground mb-3">
                  Κάθε 100 πόντοι αντιστοιχούν σε 1 ημέρα Athens City Card. Μόλις συγκεντρώσετε αρκετούς πόντους,
                  επικοινωνήστε με το δήμο για να λάβετε την κάρτα σας.
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="text-sm bg-vibrant-teal text-white">
                    100 πόντοι = 1 ημέρα
                  </Badge>
                  <Badge className="text-sm bg-vibrant-purple text-white">
                    300 πόντοι = 3 ημέρες
                  </Badge>
                  <Badge className="text-sm bg-vibrant-orange text-white">
                    600 πόντοι = 6 ημέρες
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

    
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">Ανταμοιβές</h1>
        <p className="text-muted-foreground mb-8">Κερδίζεις πόντους, ξεκλειδώνεις προνόμια!</p>

        <Card className="mb-8 border-2 border-vibrant-purple/20 bg-gradient-to-br from-background to-vibrant-purple/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="text-vibrant-yellow" />
              Πόντοι σας
            </CardTitle>
            <CardDescription>Κερδίστε πόντους συμμετέχοντας σε εκδηλώσεις</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold bg-gradient-warm bg-clip-text text-transparent mb-4">{userPoints}</div>
            {nextBadge && (
              <>
                <Progress value={progressToNext} className="mb-2 h-3" />
                <p className="text-sm text-muted-foreground">
                  {pointsToNext} πόντοι ακόμα για το σήμα "{nextBadge.name}"
                </p>
              </>
            )}
            {!nextBadge && <p className="text-sm text-success">Συγχαρητήρια! Ξεκλειδώσατε όλα τα σήματα! 🎉</p>}
          </CardContent>
        </Card>

        <Card className="mb-8 border-2 border-vibrant-teal/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="text-vibrant-teal" />
              Τα Σήματά σας
            </CardTitle>
            <CardDescription>Ξεκλειδώστε σήματα συγκεντρώνοντας πόντους</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {badges.map((badge) => {
                const Icon = badge.icon;
                const isUnlocked = userPoints >= badge.pointsRequired;

                const colorClass = isUnlocked 
                  ? badge.pointsRequired >= 1000 ? "border-vibrant-purple bg-gradient-to-br from-vibrant-purple/10 to-vibrant-yellow/10"
                    : badge.pointsRequired >= 500 ? "border-vibrant-orange bg-gradient-to-br from-vibrant-orange/10 to-accent/10"
                    : badge.pointsRequired >= 200 ? "border-vibrant-teal bg-vibrant-teal/10"
                    : "border-primary bg-primary/10"
                  : "border-muted bg-muted/20 opacity-60";

                const iconColorClass = isUnlocked
                  ? badge.pointsRequired >= 1000 ? "text-vibrant-purple"
                    : badge.pointsRequired >= 500 ? "text-vibrant-orange"
                    : badge.pointsRequired >= 200 ? "text-vibrant-teal"
                    : "text-primary"
                  : "text-muted-foreground";

                return (
                  <div
                    key={badge.name}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all hover:scale-105 ${colorClass}`}
                  >
                    <div className={`relative p-4 rounded-full mb-3 ${isUnlocked ? "bg-background/50" : "bg-muted"}`}>
                      <Icon className={`w-8 h-8 ${iconColorClass}`} />
                      {!isUnlocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium text-center mb-1">{badge.name}</p>
                    <p className="text-xs text-muted-foreground text-center mb-2">{badge.description}</p>
                    {isUnlocked ? (
                      <Badge className="text-xs bg-success text-success-foreground">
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

        <Card className="mb-8 border-2 border-vibrant-orange/30 bg-gradient-to-br from-background to-vibrant-orange/5">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <CreditCard className="w-8 h-8 text-vibrant-orange" />
              <CardTitle className="text-vibrant-orange">Athens City Card</CardTitle>
            </div>
            <CardDescription>Οι πόντοι σας μετατρέπονται σε Athens City Card</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-foreground">
                Η Athens City Card σας προσφέρει πρόσβαση σε όλα τα μουσεία, αξιοθέατα και δραστηριότητες της πόλης με
                μία μόνο κάρτα!
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-teal/10 border border-vibrant-teal/20">
                  <Ticket className="w-5 h-5 text-vibrant-teal mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Προτεραιότητα Εισόδου</h4>
                    <p className="text-sm text-muted-foreground">
                      Ακρόπολη, Παρθενώνας, Μουσείο Ακρόπολης και άλλα μουσεία
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-purple/10 border border-vibrant-purple/20">
                  <MapPin className="w-5 h-5 text-vibrant-purple mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Hop-on Hop-off Bus</h4>
                    <p className="text-sm text-muted-foreground">Ξενάγηση στην πόλη με το τουριστικό λεωφορείο</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-vibrant-orange/10 border border-vibrant-orange/20">
                  <Building2 className="w-5 h-5 text-vibrant-orange mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Κρουαζιέρα Ημέρας</h4>
                    <p className="text-sm text-muted-foreground">Ύδρα, Πόρος και Αίγινα (κατά τη θερινή περίοδο)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-accent/10 border border-accent/20">
                  <Gift className="w-5 h-5 text-accent mt-0.5" />
                  <div>
                    <h4 className="font-semibold mb-1">Ευέλικτη Διάρκεια</h4>
                    <p className="text-sm text-muted-foreground">Διαθέσιμη για 1 έως 6 ημέρες</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gradient-to-r from-vibrant-yellow/20 to-vibrant-orange/20 border-2 border-vibrant-yellow/30">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Award className="w-5 h-5 text-vibrant-orange" />
                  Πώς να εξαργυρώσετε τους πόντους σας
                </h4>
                <p className="text-sm text-foreground mb-3">
                  Κάθε 100 πόντοι αντιστοιχούν σε 1 ημέρα Athens City Card. Μόλις συγκεντρώσετε αρκετούς πόντους,
                  επικοινωνήστε με το δήμο για να λάβετε την κάρτα σας.
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="text-sm bg-vibrant-teal text-white">
                    100 πόντοι = 1 ημέρα
                  </Badge>
                  <Badge className="text-sm bg-vibrant-purple text-white">
                    300 πόντοι = 3 ημέρες
                  </Badge>
                  <Badge className="text-sm bg-vibrant-orange text-white">
                    600 πόντοι = 6 ημέρες
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Rewards;
