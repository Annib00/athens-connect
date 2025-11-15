import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import volunteerImg from "@/assets/volunteer-illustration.jpg";

const Volunteerism = () => {
  const events = Array(6).fill(null).map((_, i) => ({
    title: `Εθελοντική Δράση ${i + 1}`,
    description: "Συμμετοχή σε εθελοντική δράση για την κοινότητα",
    category: "volunteerism",
    date: `${15 + i} Νοεμβρίου 2025`,
    location: "Αθήνα",
    image: volunteerImg,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Εθελοντισμός</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <EventCard key={index} {...event} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Volunteerism;
