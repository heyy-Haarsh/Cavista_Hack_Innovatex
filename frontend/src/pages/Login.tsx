import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Activity,
  Stethoscope,
  User,
  ArrowLeft,
  Mail,
  Lock,
  ChevronRight,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppStore } from "@/store/useAppStore";
import type { UserRole } from "@/store/useAppStore";
import { useToast } from "@/hooks/use-toast";
import { dbLogin, dbRegisterDoctor, dbRegisterPatient } from "@/services/api";
import Logo from "@/components/shared/Logo";

const Login = () => {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get("role") as UserRole) || null;

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(initialRole);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const user = useAppStore((s) => s.user);
  const setAuth = useAppStore((s) => s.setAuth);
  const { toast } = useToast();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === "doctor" ? "/doctor" : "/patient");
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setLoading(true);

    try {
      if (isLogin) {
        // ── Try MongoDB login first ──────────────────────────────
        try {
          const result = await dbLogin(email, password, selectedRole);
          setAuth(
            { id: result.user_id, email: result.email, name: result.name, role: result.role, profile_completed: result.profile_completed },
            null
          );
          toast({ title: `Welcome back, ${result.name}!`, description: "Signed in successfully." });
          navigate(result.role === "doctor" ? "/doctor" : "/patient");
          return;
        } catch (dbErr: any) {
          // If backend is down, allow demo fallback below
          if (dbErr.message?.includes("503") || dbErr.message?.includes("fetch") || dbErr.message?.includes("network")) {
            console.warn("MongoDB backend unavailable — using demo mode");
          } else {
            throw dbErr; // real auth error (wrong password, not found)
          }
        }

        // ── Demo fallback ─────────────────────────────────────────
        const displayName = email?.split?.("@")?.[0] || (selectedRole === "doctor" ? "Dr. Demo Doctor" : "Demo Patient");
        const demoId = selectedRole === "doctor" ? "DOC-DEMO-001" : "PAT-DEMO-001";
        setAuth({ id: demoId, email: email || `${selectedRole}@cavista.demo`, name: displayName, role: selectedRole }, null);
        toast({ title: "Demo Mode", description: `Backend offline — signed in as demo ${selectedRole}.` });
        navigate(selectedRole === "doctor" ? "/doctor" : "/patient");

      } else {
        // ── Register ───────────────────────────────────────────────
        if (!name) {
          toast({ title: "Name required", description: "Please enter your full name.", variant: "destructive" });
          setLoading(false);
          return;
        }
        try {
          if (selectedRole === "doctor") {
            const result = await dbRegisterDoctor({ full_name: name, email, password });
            toast({ title: "Account created!", description: `Welcome, ${result.name}! Please sign in.` });
          } else {
            const result = await dbRegisterPatient({ full_name: name, email, password });
            toast({ title: "Account created!", description: `Welcome, ${result.name}! Please sign in.` });
          }
          setIsLogin(true);
        } catch (regErr: any) {
          if (regErr.message?.includes("503") || regErr.message?.includes("fetch") || regErr.message?.includes("network")) {
            // Backend down — just log them in as demo
            const demoId = selectedRole === "doctor" ? "DOC-DEMO-001" : "PAT-DEMO-001";
            setAuth({ id: demoId, email, name, role: selectedRole }, null);
            toast({ title: "Demo Mode", description: "Backend offline — registered and signed in as demo." });
            navigate(selectedRole === "doctor" ? "/doctor" : "/patient");
          } else {
            throw regErr;
          }
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Authentication failed.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Role Selection ──
  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="w-full max-w-xl">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-3">
              <Logo size="md" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Choose Your Portal</h1>
            <p className="text-sm text-gray-500">Select your role to continue</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Doctor */}
            <button
              onClick={() => setSelectedRole("doctor")}
              className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:border-blue-300 hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                <Stethoscope className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-1">
                Doctor Portal
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                Consultations, AI analysis, verification, prescriptions, and recovery plans.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["Voice Recording", "AI Diagnosis", "Prescribe"].map((t) => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 font-medium">
                    {t}
                  </span>
                ))}
              </div>
            </button>

            {/* Patient */}
            <button
              onClick={() => setSelectedRole("patient")}
              className="bg-white border border-gray-200 rounded-xl p-6 text-left hover:border-blue-300 hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-1">
                Patient Dashboard
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                Timeline, pending tests, reports, diagnosis, prescription, and recovery plan.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["Timeline", "Reports", "Recovery Plan"].map((t) => (
                  <span key={t} className="text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 font-medium">
                    {t}
                  </span>
                ))}
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Login Form ──
  const isDoctor = selectedRole === "doctor";

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <button
          onClick={() => setSelectedRole(null)}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Change Role
        </button>

        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-2">
            <Logo size="md" subtitle={isDoctor ? "Doctor" : "Patient"} />
          </div>
        </div>

        <Card className="bg-white border-gray-200 shadow-sm">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-lg text-gray-900">
              {isLogin ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <CardDescription className="text-gray-500 text-sm">
              {isLogin
                ? `Sign in to your ${isDoctor ? "doctor" : "patient"} account`
                : `Register as a ${isDoctor ? "healthcare provider" : "patient"}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-3">
              {!isLogin && (
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm text-gray-700">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder={isDoctor ? "Dr. Aditi Mehta" : "Rajesh Kumar"}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-9 border-gray-200 focus:border-blue-400"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm text-gray-700">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={isDoctor ? "doctor@hospital.com" : "patient@email.com"}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9 border-gray-200 focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm text-gray-700">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 border-gray-200 focus:border-blue-400"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium h-10"
                disabled={loading}
              >
                {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
              </Button>
            </form>

            <Separator className="bg-gray-100" />

            <div className="space-y-2">
              <p className="text-center text-xs text-gray-400">Quick Demo Access</p>
              <Button
                variant="outline"
                className="w-full border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
                onClick={() => {
                  const demoName = isDoctor ? "Dr. Aditi Mehta" : "Rajesh Kumar";
                  const demoId = isDoctor ? "DOC-001" : "PAT-00123";
                  setAuth(
                    {
                      id: demoId,
                      email: `${isDoctor ? "dr.aditi" : "rajesh"}@cavista.demo`,
                      name: demoName,
                      role: selectedRole,
                    },
                    null
                  );
                  toast({ title: "Demo Mode", description: `Signed in as ${demoName}` });
                  navigate(isDoctor ? "/doctor" : "/patient");
                }}
              >
                Enter as Demo {isDoctor ? "Doctor" : "Patient"}
              </Button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-gray-400 hover:text-blue-600 transition-colors"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
