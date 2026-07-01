import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Activity,
  Shield,
  Brain,
  Mic,
  FileText,
  Heart,
  Lock,
  ChevronRight,
  Stethoscope,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/shared/Logo";

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Mic,
      title: "Voice-First EMR",
      description:
        "Record consultations. AI transcribes and structures data into SOAP notes automatically.",
    },
    {
      icon: Brain,
      title: "AI Diagnosis Engine",
      description:
        "Multi-agent AI analyzes symptoms, lab reports, and history to generate diagnosis with confidence levels.",
    },
    {
      icon: Shield,
      title: "Blockchain Verified",
      description:
        "Every EMR, report, prescription, and diagnosis is hashed for tamper-proof medical records.",
    },
    {
      icon: FileText,
      title: "Timeline Storage",
      description:
        "All patient data stored chronologically. Every event is traceable from visit to recovery.",
    },
    {
      icon: Heart,
      title: "AI Recovery Plans",
      description:
        "Personalized diet, lifestyle, and follow-up schedules generated from diagnosis and history.",
    },
    {
      icon: Lock,
      title: "Role-Based Access",
      description:
        "Doctors verify AI suggestions. Patients view only approved data. Full separation of concerns.",
    },
  ];

  const flowSteps = [
    { step: "01", title: "Voice Recording", desc: "Consultation captured", icon: Mic },
    { step: "02", title: "AI Transcription", desc: "Speech → Structured EMR", icon: FileText },
    { step: "03", title: "Tests Ordered", desc: "Displayed on patient portal", icon: Activity },
    { step: "04", title: "Reports Uploaded", desc: "Appended to EMR", icon: Shield },
    { step: "05", title: "AI Diagnosis", desc: "Multi-factor analysis", icon: Brain },
    { step: "06", title: "Doctor Verifies", desc: "Human review + seal", icon: Stethoscope },
    { step: "07", title: "Recovery Plan", desc: "Diet & follow-up generated", icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-6">
          <div className="cursor-pointer" onClick={() => navigate("/")}>
            <Logo size="md" />
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
              Features
            </a>
            <a href="#flow" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
              How It Works
            </a>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/login?role=patient")}
                className="text-gray-600 border-gray-200 hover:bg-gray-50"
              >
                Patient Login
              </Button>
              <Button
                size="sm"
                onClick={() => navigate("/login?role=doctor")}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Doctor Portal
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </nav>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden bg-gradient-to-br from-white to-blue-50/30">
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Column: Text Content */}
            <div className="text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium mb-6">
                <Shield className="w-3.5 h-3.5" />
                Blockchain-Secured Medical Records
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.1]">
                Voice In. <br />
                <span className="text-blue-600">Smart EMR Out.</span>
              </h1>

              <p className="text-lg text-gray-500 mb-10 leading-relaxed max-w-lg">
                Transform clinician-patient interactions into structured, verified, tamper-proof,
                timeline-based medical records — and secure them with AI at every step.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Button
                  size="lg"
                  onClick={() => navigate("/login?role=doctor")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 h-14 text-base w-full sm:w-auto shadow-lg shadow-blue-200"
                >
                  Doctor Portal
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/login?role=patient")}
                  className="border-gray-200 text-gray-700 hover:bg-white bg-white/50 px-8 h-14 text-base w-full sm:w-auto"
                >
                  Patient Dashboard
                </Button>
              </div>
            </div>

            {/* Right Column: Hero Image (Phones) */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-blue-400/10 rounded-full blur-3xl group-hover:bg-blue-400/20 transition-all duration-700" />
              <div className="relative animate-in zoom-in-95 duration-700 wave-animation">
                <img
                  src="/src/assets/hero-bg.png"
                  alt="Cavista Mobile App"
                  className="w-full h-auto drop-shadow-[0_20px_50px_rgba(37,99,235,0.2)] rounded-2xl"
                  style={{ filter: "brightness(1.05) contrast(1.02)" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Flow Steps ─── */}
      <section id="flow" className="py-24 bg-white relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-blue-50/30 -skew-x-12 transform origin-top translate-x-1/2" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div className="text-left">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Complete Data Flow</h2>
              <p className="text-gray-500 text-base max-w-md">
                From voice recording to verified recovery plan — every step is automated,
                audited, and secured on the blockchain.
              </p>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
                <Shield className="w-4 h-4" />
                ISO 27001 Compliant Flow
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
            {flowSteps.map((s, i) => (
              <div
                key={i}
                className="group relative bg-white border border-gray-100 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1"
              >
                {/* Step Number */}
                <div className="text-4xl font-black text-gray-50 mb-4 absolute top-4 right-6 group-hover:text-blue-50 transition-colors">
                  {s.step}
                </div>

                {/* Icon Box */}
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                  <s.icon className="w-6 h-6 text-blue-600 group-hover:text-white" />
                </div>

                <div className="relative z-10">
                  <h3 className="text-sm font-bold text-gray-900 mb-2 leading-tight">
                    {s.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">
                    {s.desc}
                  </p>
                </div>

                {/* Visual Connector for Desktop */}
                {i < flowSteps.length - 1 && (
                  <div className="hidden xl:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-20">
                    <ChevronRight className="w-4 h-4 text-gray-200 group-hover:text-blue-200 transition-colors" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Grid ─── */}
      <section id="features" className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Built for Modern Healthcare</h2>
            <p className="text-gray-500 text-sm max-w-md mx-auto">
              Every feature designed to save doctor time and improve patient outcomes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-xl p-6 hover:border-blue-200 hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-16 bg-gray-50/70">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mx-auto bg-white border border-gray-100 rounded-2xl p-10 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to Transform Your Practice?</h2>
            <p className="text-gray-500 text-sm mb-8 max-w-md mx-auto">
              Join healthcare professionals using CAVISTA for AI-powered, verified EMR management.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                size="lg"
                onClick={() => navigate("/login?role=doctor")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 h-12"
              >
                Start as Doctor
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/login?role=patient")}
                className="border-gray-200 text-gray-700 h-12 px-8"
              >
                Start as Patient
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="cursor-pointer" onClick={() => navigate("/")}>
            <Logo size="sm" />
          </div>
          <p className="text-xs text-gray-400">
            © 2026 CAVISTA Smart EMR & Diagnostic Assistant. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;