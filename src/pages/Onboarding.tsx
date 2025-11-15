import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import volunteerImg from "@/assets/volunteer-illustration.jpg";
import entertainmentImg from "@/assets/entertainment-illustration.jpg";
import seminarImg from "@/assets/seminar-illustration.jpg";

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [interests, setInterests] = useState({
    volunteerism: [] as string[],
    entertainment: [] as string[],
    seminars: [] as string[],
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    } else if (user) {
      // Load existing interests from database
      loadExistingInterests();
    }
  }, [user, loading, navigate]);

  const loadExistingInterests = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("user_interests")
        .select("category, interest")
        .eq("user_id", user.id);

      if (error) throw error;

      if (data && data.length > 0) {
        // Group interests by category
        const groupedInterests = {
          volunteerism: [] as string[],
          entertainment: [] as string[],
          seminars: [] as string[],
        };

        data.forEach(item => {
          const category = item.category as keyof typeof groupedInterests;
          if (groupedInterests[category]) {
            groupedInterests[category].push(item.interest);
          }
        });

        setInterests(groupedInterests);
      }
    } catch (error) {
      console.error("Error loading interests:", error);
    }
  };

  const volunteerCategories = [
    "Διανομή τροφίμων",
    "Δωρεά ρούχων",
    "Φύτευση δέντρων",
    "Καθαρισμός πάρκων",
    "Φροντίδα ζώων",
    "Υποστήριξη ηλικιωμένων",
    "Πολιτική προστασία",
    "Διοργάνωση εθελοντικών εκδηλώσεων",
  ];

  const entertainmentCategories = [
    "Μπαρ", "Καφετέριες", "Εστιατόρια", "Κινηματογράφος",
    "Θέατρο", "Ζωντανή μουσική / συναυλίες", "Φεστιβάλ / πολιτιστικές εκδηλώσεις",
    "Μουσεία", "Εκθέσεις τέχνης", "Τέχνη του δρόμου", "Γυμναστήρια",
    "Τρέξιμο / ποδηλασία / υπαίθριες δραστηριότητες", "Γιόγκα / Pilates",
  ];

  const seminarCategories = [
    "Τεχνολογία / ψηφιακές δεξιότητες",
    "Επιχειρηματικότητα / startups",
    "Βιωσιμότητα",
    "Πολιτισμός / ιστορία",
    "Γλώσσες",
    "Φωτογραφία / τέχνες",
    "Υγεία & ευεξία",
    "Προγράμματα για παιδιά",
    "Επαγγελματική ανάπτυξη",
    "Πρώτες βοήθειες / κοινωνική φροντίδα",
  ];

  const toggleInterest = (category: keyof typeof interests, value: string) => {
    setInterests(prev => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter(item => item !== value)
        : [...prev[category], value]
    }));
  };

  const saveInterests = async () => {
    if (!user) return;

    setSaving(true);

    try {
      // Prepare interests data for database
      const interestsData = [
        ...interests.volunteerism.map(interest => ({
          user_id: user.id,
          category: 'volunteerism',
          interest,
        })),
        ...interests.entertainment.map(interest => ({
          user_id: user.id,
          category: 'entertainment',
          interest,
        })),
        ...interests.seminars.map(interest => ({
          user_id: user.id,
          category: 'seminars',
          interest,
        })),
      ];

      // Delete existing interests first
      await supabase
        .from('user_interests')
        .delete()
        .eq('user_id', user.id);

      // Insert new interests
      if (interestsData.length > 0) {
        const { error } = await supabase
          .from('user_interests')
          .insert(interestsData);

        if (error) throw error;
      }

      toast({
        title: "Επιτυχία!",
        description: "Τα ενδιαφέροντά σας αποθηκεύτηκαν",
      });

      navigate("/home");
    } catch (error: any) {
      toast({
        title: "Σφάλμα",
        description: error.message || "Δεν ήταν δυνατή η αποθήκευση των ενδιαφερόντων",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      saveInterests();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSkip = () => {
    navigate("/home");
  };

  const getStepContent = () => {
    switch (step) {
      case 1:
        return {
          title: "Εθελοντισμός",
          description: "Επιλέξτε τους τομείς εθελοντισμού που σας ενδιαφέρουν",
          image: volunteerImg,
          categories: volunteerCategories,
          key: "volunteerism" as const,
        };
      case 2:
        return {
          title: "Ψυχαγωγία",
          description: "Τι είδους εκδηλώσεις και δραστηριότητες σας ενδιαφέρουν;",
          image: entertainmentImg,
          categories: entertainmentCategories,
          key: "entertainment" as const,
        };
      case 3:
        return {
          title: "Σεμινάρια & Εκπαίδευση",
          description: "Σε ποιους τομείς θέλετε να μάθετε και να εξελιχθείτε;",
          image: seminarImg,
          categories: seminarCategories,
          key: "seminars" as const,
        };
      default:
        return null;
    }
  };

  const content = getStepContent();
  if (!content) return null;

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center mb-2">
            Ας προσαρμόσουμε την εμπειρία σας!
          </h1>
          <p className="text-center text-muted-foreground mb-6">
            Βήμα {step} από 3
          </p>
          <Progress value={(step / 3) * 100} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <div className="mb-4 rounded-xl overflow-hidden">
              <img src={content.image} alt={content.title} className="w-full h-48 object-cover" />
            </div>
            <CardTitle className="text-2xl">{content.title}</CardTitle>
            <CardDescription>{content.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {content.categories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={category}
                    checked={interests[content.key].includes(category)}
                    onCheckedChange={() => toggleInterest(content.key, category)}
                  />
                  <Label htmlFor={category} className="cursor-pointer">
                    {category}
                  </Label>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={step === 1 || saving}
              >
                Πίσω
              </Button>
              
              <Button
                variant="ghost"
                onClick={handleSkip}
                disabled={saving}
              >
                Παράλειψη
              </Button>

              <Button onClick={handleNext} disabled={saving}>
                {saving ? "Αποθήκευση..." : step === 3 ? "Ολοκλήρωση" : "Επόμενο"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
