import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const Home = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchEvents();
      fetchUserProfile();
    }
  }, [user]);

  const fetchEvents = async () => {
    // First, fetch user's interests to personalize recommendations
    let userInterestsList: string[] = [];
    
    if (user) {
      const { data: interestsData } = await supabase
        .from("user_interests")
        .select("interest")
        .eq("user_id", user.id);
      
      if (interestsData && interestsData.length > 0) {
        userInterestsList = interestsData.map(i => i.interest);
      }
    }

    // Fetch all events
    const { data: eventsData } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });

    if (eventsData) {
      // If user has interests, sort events by relevance
      if (userInterestsList.length > 0) {
        const sortedEvents = eventsData.sort((a, b) => {
          const aMatches = a.tags?.filter((tag: string) => userInterestsList.includes(tag)).length || 0;
          const bMatches = b.tags?.filter((tag: string) => userInterestsList.includes(tag)).length || 0;
          return bMatches - aMatches; // Sort by most matches first
        });
        setEvents(sortedEvents.slice(0, 6)); // Show top 6 most relevant
      } else {
        setEvents(eventsData.slice(0, 6));
      }
    }

    // Fetch user registrations
    if (user) {
      const { data: registrationsData } = await supabase
        .from("event_registrations")
        .select("event_id")
        .eq("user_id", user.id);

      if (registrationsData) {
        setRegistrations(new Set(registrationsData.map(r => r.event_id)));
      }
    }
  };

  const fetchUserProfile = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (data) {
      setUserProfile(data);
    }
  };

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
            <h1 className="text-4xl font-bold mb-4">
              Γεια σου{userProfile ? `, ${userProfile.first_name}` : ''}!
            </h1>
            <p className="text-xl opacity-90">
              Ανακάλυψε εκδηλώσεις προσαρμοσμένες στα ενδιαφέροντά σου
            </p>
          </div>

          <h2 className="text-2xl font-bold mb-6">Προτεινόμενες Εκδηλώσεις</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                id={event.id}
                title={event.title}
                description={event.description}
                category={event.category}
                date={event.date}
                location={event.location}
                image={event.image_url}
                points={event.points}
                max_participants={event.max_participants}
                isRegistered={registrations.has(event.id)}
                onRegistrationChange={() => {
                  fetchEvents();
                  fetchUserProfile();
                }}
              />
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
                      {userProfile?.points || 0} πόντοι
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
