import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, TrendingUp } from "lucide-react";
import volunteerImg from "@/assets/volunteer-illustration.jpg";
import entertainmentImg from "@/assets/entertainment-illustration.jpg";
import seminarImg from "@/assets/seminar-illustration.jpg";

const Home = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);
  const personalizedEvents = [
    {
      title: "Καθαρισμός Πάρκου Πεδίου Άρεως",
      description: "Συμμετοχή σε εθελοντικό καθαρισμό του πάρκου",
      category: "volunteerism",
      date: "15 Νοεμβρίου 2025, 10:00",
      location: "Πάρκο Πεδίου Άρεως",
      image: volunteerImg,
    },
    {
      title: "Φεστιβάλ Τζαζ Αθήνας",
      description: "Απολαύστε ζωντανή μουσική από διεθνείς καλλιτέχνες",
      category: "entertainment",
      date: "20 Νοεμβρίου 2025, 20:00",
      location: "Μέγαρο Μουσικής",
      image: entertainmentImg,
    },
    {
      title: "Σεμινάριο Ψηφιακών Δεξιοτήτων",
      description: "Βασικές δεξιότητες για την ψηφιακή εποχή",
      category: "seminars",
      date: "18 Νοεμβρίου 2025, 18:00",
      location: "Κέντρο Πολιτισμού",
      image: seminarImg,
    },
  ];

  const exploreCategories = [
    { name: "Πολιτισμός", count: 12 },
    { name: "Αθλητισμός", count: 8 },
    { name: "Τεχνολογία", count: 15 },
    { name: "Οικογένεια", count: 6 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <section className="mb-12">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-2xl p-8 mb-8">
            <h1 className="text-4xl font-bold mb-4">Καλώς ήρθατε στην Αθήνα Μαζί!</h1>
            <p className="text-xl opacity-90">
              Ανακαλύψτε εκδηλώσεις και δραστηριότητες προσαρμοσμένες στα ενδιαφέροντά σας
            </p>
          </div>

          <h2 className="text-2xl font-bold mb-6">Οι Προτάσεις Μου</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {personalizedEvents.map((event, index) => (
              <EventCard key={index} {...event} />
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Εξερεύνησε τον Δήμο</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {exploreCategories.map((category) => (
              <Card key={category.name} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                  <CardDescription>{category.count} εκδηλώσεις</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6">Ανταμοιβές</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-warning/10 p-3 rounded-lg">
                    <Award className="w-6 h-6 text-warning" />
                  </div>
                  <div>
                    <CardTitle>Πόντοι σας</CardTitle>
                    <CardDescription className="text-2xl font-bold text-foreground mt-1">
                      250 πόντοι
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Συμμετέχετε σε περισσότερες δραστηριότητες για να κερδίσετε πόντους!
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-success/10 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-success" />
                  </div>
                  <div>
                    <CardTitle>Επίπεδο</CardTitle>
                    <CardDescription className="text-2xl font-bold text-foreground mt-1">
                      Ενεργός Πολίτης
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  100 πόντοι ακόμα για το επόμενο επίπεδο!
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
