import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { User, MapPin, Award, Calendar, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format, isSameDay } from "date-fns";
import { el } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  first_name: string;
  last_name: string;
  email: string;
  municipality: string;
  points: number;
  created_at: string;
}

interface UserInterest {
  category: string;
  interest: string;
}

interface EventHistory {
  event_id: string;
  registered_at: string;
  events: {
    title: string;
    points: number;
    date: string;
    location: string;
    category: string;
  };
}

const Profile = () => {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [interests, setInterests] = useState<UserInterest[]>([]);
  const [history, setHistory] = useState<EventHistory[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, [user]);

  const fetchProfileData = async () => {
    if (!user) return;

    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;
      
      if (!profileData) {
        // Profile doesn't exist, redirect to onboarding
        toast({
          title: "Συμπλήρωση Προφίλ",
          description: "Παρακαλώ συμπληρώστε τα στοιχεία σας",
        });
        navigate("/onboarding");
        return;
      }
      
      setProfile(profileData);

      // Fetch interests
      const { data: interestsData, error: interestsError } = await supabase
        .from("user_interests")
        .select("category, interest")
        .eq("user_id", user.id);

      if (interestsError) throw interestsError;
      setInterests(interestsData || []);

      // Fetch event history
      const { data: historyData, error: historyError } = await supabase
        .from("event_registrations")
        .select(`
          event_id,
          registered_at,
          events (
            title,
            points,
            date,
            location,
            category
          )
        `)
        .eq("user_id", user.id)
        .order("registered_at", { ascending: false });

      if (historyError) throw historyError;
      setHistory(historyData || []);
    } catch (error: any) {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η φόρτωση των δεδομένων σας",
        variant: "destructive",
      });
    } finally {
      setLoadingData(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loadingData || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Φόρτωση...</p>
        </div>
      </div>
    );
  }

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
              <CardTitle>{profile.first_name} {profile.last_name}</CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>{profile.municipality}</span>
              </div>
              <div className="flex items-center text-sm">
                <Award className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>{profile.points} πόντοι</span>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>
                  Μέλος από {format(new Date(profile.created_at), "MMMM yyyy", { locale: el })}
                </span>
              </div>
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => navigate("/settings")}
              >
                Επεξεργασία Προφίλ
              </Button>
              <Button 
                className="w-full" 
                variant="destructive"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Αποσύνδεση
              </Button>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Στατιστικά Συμμετοχών</CardTitle>
                <CardDescription>Ο αριθμός των εκδηλώσεων που έχετε κάνει κράτηση</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="text-6xl font-bold text-primary mb-2">
                      {history.length}
                    </div>
                    <p className="text-lg text-muted-foreground">
                      {history.length === 0 ? 'Καμία εκδήλωση ακόμα' : 
                       history.length === 1 ? 'Εκδήλωση' : 'Εκδηλώσεις'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Τα Ενδιαφέροντά μου</CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate("/onboarding")}
                  >
                    Επεξεργασία
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest, index) => (
                      <Badge key={index} variant="secondary" className="px-3 py-1">
                        {interest.interest}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Δεν έχετε επιλέξει ενδιαφέροντα ακόμα.{" "}
                    <Button 
                      variant="link" 
                      className="p-0 h-auto"
                      onClick={() => navigate("/onboarding")}
                    >
                      Προσθέστε τώρα
                    </Button>
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Το Ημερολόγιό μου</CardTitle>
                <CardDescription>Εκδηλώσεις που έχετε δηλώσει συμμετοχή</CardDescription>
              </CardHeader>
              <CardContent>
                {history.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <CalendarComponent
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="rounded-md border pointer-events-auto"
                        modifiers={{
                          hasEvent: history.map(item => new Date(item.events.date))
                        }}
                        modifiersClassNames={{
                          hasEvent: "bg-vibrant-teal/20 text-vibrant-teal font-bold hover:bg-vibrant-teal/30"
                        }}
                      />
                    </div>
                    
                    {selectedDate && (
                      <div className="mt-6">
                        <h3 className="font-semibold mb-3 text-foreground">
                          Εκδηλώσεις στις {format(selectedDate, "d MMMM yyyy", { locale: el })}
                        </h3>
                        <div className="space-y-3">
                          {history
                            .filter(item => isSameDay(new Date(item.events.date), selectedDate))
                            .map((item) => (
                              <div
                                key={item.event_id}
                                className="p-4 rounded-lg border-2 border-vibrant-teal/20 bg-gradient-to-br from-background to-vibrant-teal/5 hover:border-vibrant-teal/40 transition-colors"
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <p className="font-semibold text-foreground mb-1">{item.events.title}</p>
                                    <p className="text-sm text-muted-foreground mb-1">
                                      📍 {item.events.location}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      Κράτηση: {format(new Date(item.registered_at), "d MMM yyyy", { locale: el })}
                                    </p>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    <Badge className="bg-vibrant-teal text-white">
                                      +{item.events.points} πόντοι
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                      {item.events.category === 'volunteerism' ? 'Εθελοντισμός' : 
                                       item.events.category === 'entertainment' ? 'Ψυχαγωγία' : 
                                       item.events.category === 'seminars' ? 'Σεμινάρια' : item.events.category}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            ))}
                          {history.filter(item => isSameDay(new Date(item.events.date), selectedDate)).length === 0 && (
                            <p className="text-center text-muted-foreground py-4">
                              Δεν έχετε εκδηλώσεις για αυτή την ημέρα
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">
                      Δεν έχετε κάνει κράτηση σε εκδηλώσεις ακόμα.
                    </p>
                    <Button 
                      onClick={() => navigate("/home")}
                    >
                      Εξερευνήστε Εκδηλώσεις
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
