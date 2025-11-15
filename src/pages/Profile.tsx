import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, MapPin, Award, Calendar } from "lucide-react";

const Profile = () => {
  const interests = [
    "Φύτευση δέντρων",
    "Θέατρο",
    "Ζωντανή μουσική",
    "Τεχνολογία",
    "Βιωσιμότητα",
  ];

  const history = [
    { title: "Καθαρισμός Πάρκου", date: "10 Νοε 2025", points: 50 },
    { title: "Φεστιβάλ Τζαζ", date: "8 Νοε 2025", points: 20 },
    { title: "Σεμινάριο Ψηφιακών Δεξιοτήτων", date: "5 Νοε 2025", points: 30 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Το Προφίλ μου</h1>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardHeader className="text-center">
              <div className="mx-auto bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mb-4">
                <User className="w-12 h-12 text-primary" />
              </div>
              <CardTitle>Γιάννης Παπαδόπουλος</CardTitle>
              <CardDescription>giannis@example.com</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>Δήμος Αθηναίων</span>
              </div>
              <div className="flex items-center text-sm">
                <Award className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>250 πόντοι</span>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>Μέλος από Ιαν 2025</span>
              </div>
              <Button className="w-full" variant="outline">
                Επεξεργασία Προφίλ
              </Button>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Τα Ενδιαφέροντά μου</CardTitle>
                  <Button variant="outline" size="sm">
                    Επεξεργασία
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="px-3 py-1">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ιστορικό Συμμετοχών</CardTitle>
                <CardDescription>Οι πρόσφατες δραστηριότητές σας</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {history.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"
                    >
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.date}</p>
                      </div>
                      <Badge className="bg-success/10 text-success">
                        +{item.points} πόντοι
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Στατιστικά</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-3xl font-bold text-primary">12</p>
                    <p className="text-sm text-muted-foreground">Εκδηλώσεις</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-success">8</p>
                    <p className="text-sm text-muted-foreground">Εθελοντισμός</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-accent">5</p>
                    <p className="text-sm text-muted-foreground">Σεμινάρια</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
