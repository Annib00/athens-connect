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
      <div className="absolute inset-0 bg-primary/60" />
      
      <div className="relative z-10 text-center text-primary-foreground max-w-3xl px-6">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">Αθήνα Μαζί</h1>
        <p className="text-xl md:text-2xl mb-8 leading-relaxed">
          Συμμετέχετε ενεργά στην κοινότητά σας. 
          Ανακαλύψτε εκδηλώσεις, προσφέρετε εθελοντικά και κερδίστε ανταμοιβές.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg" 
            onClick={() => navigate("/auth")}
            className="bg-accent hover:bg-accent/90 text-white text-lg px-8"
          >
            Εγγραφή
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => navigate("/auth")}
            className="border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary text-lg px-8"
          >
            Σύνδεση
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
