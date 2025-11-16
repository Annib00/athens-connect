import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import { EventScraper } from "@/components/EventScraper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Upload, Trash2, Edit } from "lucide-react";
import { format } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";

const AdminEvents = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "volunteerism",
    date: "",
    time: "",
    location: "",
    points: 10,
    max_participants: null as number | null,
    tags: [] as string[],
  });

  // Available tags for each category
  const availableTags = {
    volunteerism: [
      "Διανομή τροφίμων",
      "Δωρεά ρούχων",
      "Φύτευση δέντρων",
      "Καθαρισμός πάρκων",
      "Φροντίδα ζώων",
      "Υποστήριξη ηλικιωμένων",
      "Πολιτική προστασία",
      "Διοργάνωση εθελοντικών εκδηλώσεων",
    ],
    entertainment: [
      "Μπαρ", "Καφετέριες", "Εστιατόρια", "Κινηματογράφος",
      "Θέατρο", "Ζωντανή μουσική / συναυλίες", "Φεστιβάλ / πολιτιστικές εκδηλώσεις",
      "Μουσεία", "Εκθέσεις τέχνης", "Τέχνη του δρόμου", "Γυμναστήρια",
      "Τρέξιμο / ποδηλασία / υπαίθριες δραστηριότητες", "Γιόγκα / Pilates",
    ],
    seminars: [
      "Τεχνολογία / ψηφιακές δεξιότητες",
      "Επιχειρηματικότητα / startups",
      "Βιωσιμότητα",
      "Πολιτισμός / ιστορία",
      "Γλώσσες",
      "Φωτογραφία / τέχνες",
      "Υγεία & ευεξία",
      "Προγράμματα για παιδιά",
      "Επαγγελματική ανάπτυξη",
      "Πρώτες βοήθειες / κοινωνική φροντίδα",
    ],
  };

  useEffect(() => {
    checkAdminStatus();
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      fetchEvents();
    }
  }, [isAdmin]);

  const checkAdminStatus = async () => {
    if (!user) {
      navigate("/");
      return;
    }

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!data) {
      toast({
        title: "Δεν έχετε πρόσβαση",
        description: "Μόνο διαχειριστές μπορούν να δουν αυτή τη σελίδα",
        variant: "destructive",
      });
      navigate("/home");
      return;
    }

    setIsAdmin(true);
    setLoading(false);
  };

  const fetchEvents = async () => {
    const { data } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });

    if (data) {
      setEvents(data);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return null;

    const fileExt = imageFile.name.split(".").pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("event-images")
      .upload(filePath, imageFile);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("event-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = editingEvent?.image_url || null;

      if (imageFile) {
        imageUrl = await uploadImage();
      }

      const dateTime = `${formData.date}T${formData.time}:00`;
      const eventData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        date: dateTime,
        location: formData.location,
        points: formData.points,
        max_participants: formData.max_participants,
        image_url: imageUrl,
        tags: formData.tags,
      };

      if (editingEvent) {
        const { error } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", editingEvent.id);

        if (error) throw error;

        toast({
          title: "Επιτυχής ενημέρωση!",
          description: "Η εκδήλωση ενημερώθηκε επιτυχώς",
        });
      } else {
        const { error } = await supabase
          .from("events")
          .insert([eventData]);

        if (error) throw error;

        toast({
          title: "Επιτυχής δημιουργία!",
          description: "Η εκδήλωση δημιουργήθηκε επιτυχώς",
        });
      }

      resetForm();
      fetchEvents();
    } catch (error: any) {
      toast({
        title: "Σφάλμα",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event: any) => {
    const eventDate = new Date(event.date);
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      category: event.category,
      date: format(eventDate, "yyyy-MM-dd"),
      time: format(eventDate, "HH:mm"),
      location: event.location,
      points: event.points,
      max_participants: event.max_participants,
      tags: event.tags || [],
    });
    setImagePreview(event.image_url || "");
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτήν την εκδήλωση;")) {
      return;
    }

    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: "Σφάλμα",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Επιτυχής διαγραφή!",
        description: "Η εκδήλωση διαγράφηκε επιτυχώς",
      });
      fetchEvents();
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "volunteerism",
      date: "",
      time: "",
      location: "",
      points: 10,
      max_participants: null,
      tags: [],
    });
    setImageFile(null);
    setImagePreview("");
    setEditingEvent(null);
    setShowForm(false);
  };

  const toggleTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  if (loading || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Διαχείριση Εκδηλώσεων</h1>
          {!showForm && (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Νέα Εκδήλωση
            </Button>
          )}
        </div>

        {/* Event Scraper Component */}
        <div className="mb-8">
          <EventScraper onScrapeComplete={fetchEvents} />
        </div>

        {showForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>
                {editingEvent ? "Επεξεργασία Εκδήλωσης" : "Νέα Εκδήλωση"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Τίτλος</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Περιγραφή</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="category">Κατηγορία</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="volunteerism">Εθελοντισμός</SelectItem>
                      <SelectItem value="entertainment">Ψυχαγωγία</SelectItem>
                      <SelectItem value="seminars">Σεμινάρια</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Tags (Επιλέξτε τα κατάλληλα)</Label>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 p-4 border rounded-lg max-h-60 overflow-y-auto">
                    {availableTags[formData.category as keyof typeof availableTags].map((tag) => (
                      <div key={tag} className="flex items-center space-x-2">
                        <Checkbox
                          id={`tag-${tag}`}
                          checked={formData.tags.includes(tag)}
                          onCheckedChange={() => toggleTag(tag)}
                        />
                        <Label htmlFor={`tag-${tag}`} className="text-sm cursor-pointer">
                          {tag}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Επιλέξτε τα tags που ταιριάζουν με αυτήν την εκδήλωση για καλύτερες personalized προτάσεις
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Ημερομηνία</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Ώρα</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Τοποθεσία</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="points">Πόντοι</Label>
                    <Input
                      id="points"
                      type="number"
                      value={formData.points}
                      onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_participants">Μέγιστοι Συμμετέχοντες</Label>
                    <Input
                      id="max_participants"
                      type="number"
                      value={formData.max_participants || ""}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        max_participants: e.target.value ? parseInt(e.target.value) : null 
                      })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="image">Εικόνα</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-20 h-20 object-cover rounded"
                      />
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {loading ? "Αποθήκευση..." : editingEvent ? "Ενημέρωση" : "Δημιουργία"}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Ακύρωση
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <Card key={event.id}>
              {event.image_url && (
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <CardHeader>
                <CardTitle>{event.title}</CardTitle>
                <CardDescription>{event.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm mb-4">
                  <p><strong>Κατηγορία:</strong> {event.category}</p>
                  <p><strong>Ημερομηνία:</strong> {format(new Date(event.date), "PPP HH:mm")}</p>
                  <p><strong>Τοποθεσία:</strong> {event.location}</p>
                  <p><strong>Πόντοι:</strong> {event.points}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(event)}>
                    <Edit className="w-4 h-4 mr-1" />
                    Επεξεργασία
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(event.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Διαγραφή
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminEvents;
