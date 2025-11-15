import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import volunteerImg from "@/assets/volunteer-illustration.jpg";
import entertainmentImg from "@/assets/entertainment-illustration.jpg";
import seminarImg from "@/assets/seminar-illustration.jpg";

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [interests, setInterests] = useState({
    volunteerism: [] as string[],
    entertainment: [] as string[],
    seminars: [] as string[],
  });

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

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      navigate("/");
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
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

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={step === 1}
              >
                Πίσω
              </Button>
              <Button onClick={handleNext}>
                {step === 3 ? "Ολοκλήρωση" : "Επόμενο"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
