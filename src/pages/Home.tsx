import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import ShopRecommendationChat from "@/components/ShopRecommendationChat";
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
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchEvents();
      fetchUserProfile();
    }
  }, [user]);

  const fetchEvents = async () => {
    // First, fetch user's interests and categories to personalize recommendations
    let userInterests: { category: string; interest: string }[] = [];
    
    if (user) {
      const { data: interestsData } = await supabase
        .from("user_interests")
        .select("category, interest")
        .eq("user_id", user.id);
      
      if (interestsData && interestsData.length > 0) {
        userInterests = interestsData;
      }
    }

    // Fetch all events
    const { data: eventsData } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });

    if (eventsData) {
      // If user has interests, sort events by relevance
      if (userInterests.length > 0) {
        const sortedEvents = eventsData.sort((a, b) => {
          // Calculate relevance score for event a
          let aScore = 0;
          
          // Match by category
          const aCategoryMatches = userInterests.filter(ui => ui.category === a.category).length;
          aScore += aCategoryMatches * 2; // Category match worth 2 points
          
          // Match by tags
          if (a.tags && Array.isArray(a.tags)) {
            const userInterestStrings = userInterests.map(ui => ui.interest);
            const aTagMatches = a.tags.filter((tag: string) => 
              userInterestStrings.includes(tag)
            ).length;
            aScore += aTagMatches * 3; // Exact tag match worth 3 points
          }
          
          // Calculate relevance score for event b
          let bScore = 0;
          
          // Match by category
          const bCategoryMatches = userInterests.filter(ui => ui.category === b.category).length;
          bScore += bCategoryMatches * 2;
          
          // Match by tags
          if (b.tags && Array.isArray(b.tags)) {
            const userInterestStrings = userInterests.map(ui => ui.interest);
            const bTagMatches = b.tags.filter((tag: string) => 
              userInterestStrings.includes(tag)
            ).length;
            bScore += bTagMatches * 3;
          }
          
          return bScore - aScore; // Sort by highest score first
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
    { name: "Ψυχαγωγία", path: "/entertainment", icon: "🎭", color: "border-vibrant-purple/30 bg-gradient-to-br from-background to-vibrant-purple/10" },
    { name: "Εθελοντισμός", path: "/volunteerism", icon: "🤝", color: "border-success/30 bg-gradient-to-br from-background to-success/10" },
    { name: "Σεμινάρια", path: "/seminars", icon: "📚", color: "border-vibrant-teal/30 bg-gradient-to-br from-background to-vibrant-teal/10" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <section className="mb-12">
          <div className="bg-gradient-warm text-white rounded-2xl p-8 mb-8 shadow-lg">
            <h1 className="text-4xl font-bold mb-4">
              Γεια σου{userProfile ? `, ${userProfile.first_name}` : ''}!
            </h1>
            <p className="text-xl opacity-90">
              Ανακάλυψε εκδηλώσεις προσαρμοσμένες στα ενδιαφέροντά σου
            </p>
          </div>

          <div className="mb-8">
            <ShopRecommendationChat municipality={userProfile?.municipality || "Δήμος Αθηναίων"} />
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
                price={event.price}
                booking_url={event.booking_url}
              />
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Εξερεύνησε τον Δήμο</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {exploreCategories.map((category) => (
              <Card 
                key={category.name} 
                className={`hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-2 ${category.color}`}
                onClick={() => navigate(category.path)}
              >
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <span className="text-2xl">{category.icon}</span>
                    {category.name}
                  </CardTitle>
                  <CardDescription>Ανακάλυψε εκδηλώσεις</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-6">Ανταμοιβές</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-2 border-vibrant-orange/20 bg-gradient-to-br from-background to-vibrant-orange/5">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-vibrant-orange/20 p-3 rounded-lg">
                    <Award className="w-6 h-6 text-vibrant-orange" />
                  </div>
                  <div>
                    <CardTitle>Πόντοι σας</CardTitle>
                    <CardDescription className="text-2xl font-bold bg-gradient-warm bg-clip-text text-transparent mt-1">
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

            <Card className="border-2 border-vibrant-teal/20 bg-gradient-to-br from-background to-vibrant-teal/5">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-vibrant-teal/20 p-3 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-vibrant-teal" />
                  </div>
                  <div>
                    <CardTitle>Επίπεδο</CardTitle>
                    <CardDescription className="text-2xl font-bold text-vibrant-teal mt-1">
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
