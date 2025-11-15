import Navigation from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

const Map = () => {
  const markers = [
    { lat: 37.9838, lng: 23.7275, title: "Καθαρισμός Πάρκου", category: "volunteerism" },
    { lat: 37.9838, lng: 23.7375, title: "Φεστιβάλ Τζαζ", category: "entertainment" },
    { lat: 37.9738, lng: 23.7275, title: "Σεμινάριο", category: "seminars" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Χάρτης Πόλης</h1>
        
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex items-center justify-center bg-secondary/50">
              <div className="text-center text-muted-foreground">
                <MapPin className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Ο διαδραστικός χάρτης θα φορτωθεί εδώ</p>
                <p className="text-sm mt-2">Θα εμφανίζει όλες τις εκδηλώσεις με pins ανά κατηγορία</p>
              </div>
            </Card>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Κοντινές Εκδηλώσεις</h3>
            {markers.map((marker, index) => (
              <Card key={index} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium">{marker.title}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {marker.category}
                  </Badge>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-1" />
                  Κέντρο Αθήνας
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Map;
