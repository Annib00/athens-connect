import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import athensHero from "@/assets/athens-hero.jpg";

const Auth = () => {
  const { user, signUp, signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/home");
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await signIn(email, password);

    if (error) {
      toast({
        title: "Σφάλμα Σύνδεσης",
        description: error.message === "Invalid login credentials" 
          ? "Λάθος email ή κωδικός πρόσβασης"
          : error.message,
        variant: "destructive",
      });
    }
    
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const municipality = formData.get("municipality") as string;
    const phone = formData.get("phone") as string;
    const birthdate = formData.get("birthdate") as string;

    const { error } = await signUp(email, password, {
      first_name: firstName,
      last_name: lastName,
      municipality,
      phone,
      birthdate,
    });

    if (error) {
      toast({
        title: "Σφάλμα Εγγραφής",
        description: error.message === "User already registered"
          ? "Ο χρήστης υπάρχει ήδη"
          : error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Επιτυχής Εγγραφή!",
        description: "Ο λογαριασμός σας δημιουργήθηκε επιτυχώς",
      });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 relative">
        <img 
          src={athensHero} 
          alt="Athens cityscape" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/80 flex items-center justify-center p-12">
          <div className="text-primary-foreground max-w-lg">
            <h1 className="text-4xl font-bold mb-6">Αθήνα Μαζί</h1>
            <p className="text-xl leading-relaxed">
              Συμμετέχετε ενεργά στην κοινότητά σας. 
              Ανακαλύψτε εκδηλώσεις, προσφέρετε εθελοντικά και κερδίστε ανταμοιβές.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-secondary/30">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Καλώς ήρθατε</CardTitle>
            <CardDescription>
              Συνδεθείτε ή δημιουργήστε λογαριασμό για να ξεκινήσετε
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={isLogin ? "login" : "register"} onValueChange={(v) => setIsLogin(v === "login")}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Σύνδεση</TabsTrigger>
                <TabsTrigger value="register">Εγγραφή</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input 
                      id="login-email" 
                      name="email"
                      type="email" 
                      placeholder="email@example.com" 
                      required 
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Κωδικός</Label>
                    <Input 
                      id="login-password" 
                      name="password"
                      type="password" 
                      required 
                      disabled={loading}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Σύνδεση..." : "Σύνδεση"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Όνομα</Label>
                      <Input id="firstName" name="firstName" required disabled={loading} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Επώνυμο</Label>
                      <Input id="lastName" name="lastName" required disabled={loading} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" 
                      name="email"
                      type="email" 
                      placeholder="email@example.com" 
                      required 
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Κωδικός</Label>
                    <Input 
                      id="password" 
                      name="password"
                      type="password" 
                      required 
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="municipality">Δήμος</Label>
                    <Select defaultValue="Δήμος Αθηναίων" name="municipality">
                      <SelectTrigger id="municipality" disabled={loading}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Δήμος Αθηναίων">Δήμος Αθηναίων</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Τηλέφωνο (προαιρετικό)</Label>
                    <Input id="phone" name="phone" type="tel" disabled={loading} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthdate">Ημερομηνία Γέννησης (προαιρετικό)</Label>
                    <Input id="birthdate" name="birthdate" type="date" disabled={loading} />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="terms" required disabled={loading} />
                    <Label htmlFor="terms" className="text-sm">
                      Αποδέχομαι τους Όρους & Προϋποθέσεις
                    </Label>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Δημιουργία..." : "Δημιουργία Λογαριασμού"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
