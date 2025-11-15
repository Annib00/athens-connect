import Navigation from "@/components/Navigation";
import EventCard from "@/components/EventCard";
import entertainmentImg from "@/assets/entertainment-illustration.jpg";

const Entertainment = () => {
  const events = Array(6).fill(null).map((_, i) => ({
    title: `Εκδήλωση ${i + 1}`,
    description: "Απολαύστε μουσική, θέατρο και πολιτισμό",
    category: "entertainment",
    date: `${15 + i} Νοεμβρίου 2025`,
    location: "Κέντρο Αθήνας",
    image: entertainmentImg,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Ψυχαγωγία</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <EventCard key={index} {...event} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Entertainment;
