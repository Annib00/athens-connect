import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import athensHero from "@/assets/athens-hero.jpg";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <img 
        src={athensHero} 
        alt="Athens cityscape" 
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/70 via-vibrant-purple/50 to-vibrant-orange/60" />
      
      <div className="relative z-10 text-center text-white max-w-3xl px-6">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 drop-shadow-lg">Αθήνα Μαζί</h1>
        <p className="text-xl md:text-2xl mb-8 leading-relaxed drop-shadow-md">
          Συμμετέχετε ενεργά στην κοινότητά σας. 
          Ανακαλύψτε εκδηλώσεις, προσφέρετε εθελοντικά και κερδίστε ανταμοιβές.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            onClick={() => navigate("/auth")}
            className="bg-vibrant-orange hover:bg-vibrant-orange/90 text-white text-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Εγγραφή
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => navigate("/auth")}
            className="border-2 border-white bg-white/10 backdrop-blur-sm text-white hover:bg-white hover:text-primary text-lg px-8 shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            Σύνδεση
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
