import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, Lock, Mail, Globe } from "lucide-react";

const Settings = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Ρυθμίσεις</h1>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Ειδοποιήσεις</CardTitle>
                  <CardDescription>Διαχειριστείτε τις προτιμήσεις ειδοποιήσεών σας</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-notif">Ειδοποιήσεις email</Label>
                <Switch id="email-notif" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="event-notif">Νέες εκδηλώσεις</Label>
                <Switch id="event-notif" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="volunteer-notif">Ευκαιρίες εθελοντισμού</Label>
                <Switch id="volunteer-notif" defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Lock className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Ασφάλεια & Απόρρητο</CardTitle>
                  <CardDescription>Διαχειριστείτε τον λογαριασμό και την ασφάλειά σας</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start">
                Αλλαγή κωδικού πρόσβασης
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Ρυθμίσεις απορρήτου
              </Button>
              <div className="flex items-center justify-between">
                <Label htmlFor="public-profile">Δημόσιο προφίλ</Label>
                <Switch id="public-profile" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Επικοινωνία</CardTitle>
                  <CardDescription>Πώς θέλετε να επικοινωνούμε μαζί σας</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="newsletter">Newsletter</Label>
                <Switch id="newsletter" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="updates">Ενημερώσεις πόλης</Label>
                <Switch id="updates" defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>Γλώσσα & Περιοχή</CardTitle>
                  <CardDescription>Προτιμήσεις γλώσσας και τοποθεσίας</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-2 block">Γλώσσα</Label>
                <Button variant="outline" className="w-full justify-start">
                  Ελληνικά
                </Button>
              </div>
              <div>
                <Label className="mb-2 block">Δήμος</Label>
                <Button variant="outline" className="w-full justify-start" disabled>
                  Δήμος Αθηναίων
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4 pt-4">
            <Button variant="outline">Ακύρωση</Button>
            <Button>Αποθήκευση Αλλαγών</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
