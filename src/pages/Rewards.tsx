import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Award, Trophy, Star, Gift } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Rewards = () => {
  const badges = [
    { name: "Πρώτη Συμμετοχή", icon: Star, earned: true },
    { name: "Ενεργός Εθελοντής", icon: Award, earned: true },
    { name: "Πολιτιστικός Διερευνητής", icon: Trophy, earned: false },
    { name: "Μαθητής", icon: Gift, earned: false },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Ανταμοιβές</h1>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Πόντοι σας</CardTitle>
              <CardDescription>Κερδίστε πόντους με συμμετοχή</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary mb-4">250</div>
              <Progress value={70} className="mb-2" />
              <p className="text-sm text-muted-foreground">
                100 πόντοι ακόμα για το επόμενο επίπεδο
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Το Επίπεδό σας</CardTitle>
              <CardDescription>Ενεργός Πολίτης</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="bg-success/10 p-4 rounded-full">
                  <Trophy className="w-8 h-8 text-success" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Επίπεδο 2</p>
                  <p className="text-sm text-muted-foreground">
                    4 από 6 σημαντικά επιτεύγματα
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Τα Σήματά σας</CardTitle>
            <CardDescription>Κερδίστε σήματα συμμετέχοντας σε δραστηριότητες</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {badges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.name}
                    className={`flex flex-col items-center p-4 rounded-lg border-2 ${
                      badge.earned
                        ? "border-primary bg-primary/5"
                        : "border-muted bg-muted/20 opacity-50"
                    }`}
                  >
                    <div
                      className={`p-4 rounded-full mb-3 ${
                        badge.earned ? "bg-primary/10" : "bg-muted"
                      }`}
                    >
                      <Icon
                        className={`w-8 h-8 ${
                          badge.earned ? "text-primary" : "text-muted-foreground"
                        }`}
                      />
                    </div>
                    <p className="text-sm font-medium text-center">{badge.name}</p>
                    {badge.earned && (
                      <Badge variant="secondary" className="mt-2 text-xs">
                        Ξεκλειδώθηκε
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
