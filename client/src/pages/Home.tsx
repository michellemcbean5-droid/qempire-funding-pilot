import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { useLocation } from "wouter";
import {
  Zap, Target, Send, TrendingUp, Shield, ChevronRight,
  DollarSign, Users, BarChart3, Rocket, Star, Crown,
  ArrowRight, CheckCircle2, Sparkles
} from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "AI Funding Discovery",
      description: "Our AI scans thousands of grants, loans, and VC opportunities and matches them to your exact business profile.",
      color: "blue",
    },
    {
      icon: <Rocket className="w-6 h-6" />,
      title: "Bulk Application Engine",
      description: "Submit up to 50 customized funding applications simultaneously with one click — each tailored by AI.",
      color: "purple",
    },
    {
      icon: <Send className="w-6 h-6" />,
      title: "Personalized Outreach",
      description: "AI crafts unique outreach emails for every funder based on their type, preferences, and your business story.",
      color: "aqua",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Follow-Up Automation",
      description: "Automated follow-up sequences keep you top of mind with every funder until you get a response.",
      color: "gold",
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Pipeline Dashboard",
      description: "Track every application, email, and response in a real-time funding pipeline dashboard.",
      color: "blue",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure Document Vault",
      description: "Upload and store your business credentials, financials, and pitch decks in a secure encrypted vault.",
      color: "purple",
    },
  ];

  const stats = [
    { value: "50+", label: "Applications per Batch", icon: <Rocket className="w-5 h-5" /> },
    { value: "$2M+", label: "Funding Discovered", icon: <DollarSign className="w-5 h-5" /> },
    { value: "98%", label: "Match Accuracy", icon: <Target className="w-5 h-5" /> },
    { value: "3x", label: "Faster Than Manual", icon: <Zap className="w-5 h-5" /> },
  ];

  const fundingTypes = [
    { label: "Government Grants", icon: "🏛️", desc: "Federal, state, and local grant programs" },
    { label: "Business Loans", icon: "🏦", desc: "SBA loans, microloans, and credit lines" },
    { label: "VC Investors", icon: "💼", desc: "Venture capital and growth equity" },
    { label: "Angel Investors", icon: "👼", desc: "Early-stage angel networks" },
    { label: "Accelerators", icon: "🚀", desc: "Startup programs with funding + mentorship" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A1A] text-[#F0F0FF] overflow-x-hidden">
      {/* ── Navigation ─────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#4169E1]/20 backdrop-blur-xl bg-[#0A0A1A]/80">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            {/* Q-Bot Mascot */}
            <div className="relative w-9 h-9 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center animate-pulse-glow">
              <Zap className="w-4 h-4 text-[#00FFFF]" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#D4AF37] flex items-center justify-center text-[6px]">👑</div>
            </div>
            <div>
              <span className="font-bold text-lg gradient-text-ocean" style={{ fontFamily: "Space Grotesk" }}>
                Q-Empire
              </span>
              <span className="text-[#00FFFF] font-semibold text-lg ml-1">FundingPilot</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-[#F0F0FF]/70">
            <a href="#features" className="hover:text-[#00FFFF] transition-colors">Features</a>
            <a href="#funding-types" className="hover:text-[#00FFFF] transition-colors">Funding Types</a>
            <a href="#how-it-works" className="hover:text-[#00FFFF] transition-colors">How It Works</a>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="btn-cyber text-sm px-5 py-2"
              >
                Go to Dashboard
              </button>
            ) : (
              <button
                onClick={() => startLogin()}
                className="btn-cyber text-sm px-5 py-2"
              >
                Get Started Free
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 cyber-grid-bg overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-[#4169E1]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full bg-[#BF00FF]/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 w-64 h-64 rounded-full bg-[#00FFFF]/5 blur-3xl pointer-events-none" />

        <div className="container relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Copy */}
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4169E1]/15 border border-[#4169E1]/30 text-[#00FFFF] text-sm font-semibold mb-6">
                <Sparkles className="w-4 h-4" />
                AI-Powered Funding Automation
              </div>

              <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6" style={{ fontFamily: "Space Grotesk" }}>
                Unlock Your{" "}
                <span className="gradient-text-ocean">Business Funding</span>{" "}
                on Autopilot
              </h1>

              <p className="text-lg text-[#F0F0FF]/70 mb-8 leading-relaxed max-w-xl">
                Q-Empire FundingPilot discovers grants, loans, and VC investors tailored to your business — then automatically submits up to 50 applications, sends personalized outreach, and follows up until you secure funding.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                {isAuthenticated ? (
                  <button onClick={() => navigate("/dashboard")} className="btn-cyber flex items-center gap-2 text-base px-7 py-3">
                    <Rocket className="w-5 h-5" /> Launch Dashboard
                  </button>
                ) : (
                  <button onClick={() => startLogin()} className="btn-cyber flex items-center gap-2 text-base px-7 py-3">
                    <Rocket className="w-5 h-5" /> Start for Free
                  </button>
                )}
                <a href="#how-it-works" className="flex items-center gap-2 px-7 py-3 rounded-lg border border-[#4169E1]/40 text-[#F0F0FF]/80 hover:border-[#4169E1] hover:text-[#00FFFF] transition-all text-base font-medium">
                  See How It Works <ChevronRight className="w-4 h-4" />
                </a>
              </div>

              <div className="flex flex-wrap gap-5 text-sm text-[#F0F0FF]/60">
                {["No credit card required", "50 apps per batch", "AI-personalized"].map(item => (
                  <span key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00FFFF]" /> {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Michelle Mermaid Visual */}
            <div className="relative flex justify-center animate-fade-in-up stagger-2">
              <div className="relative w-80 h-80 lg:w-96 lg:h-96">
                {/* Michelle mermaid avatar */}
                <div className="absolute inset-0 rounded-full gradient-mermaid-tail opacity-20 blur-2xl animate-pulse-glow" />
                <div className="relative w-full h-full rounded-full border-2 border-[#4169E1]/40 bg-gradient-to-b from-[#0D0D2B] to-[#0A0A1A] flex flex-col items-center justify-center overflow-hidden">
                  {/* Crown */}
                  <div className="text-5xl mb-2 animate-bounce-slow">👑</div>
                  {/* Michelle representation */}
                  <div className="w-28 h-28 rounded-full bg-gradient-to-b from-[#8B6914] to-[#5C4A1E] flex items-center justify-center text-6xl mb-2 border-4 border-[#D4AF37]/50">
                    🧜🏾‍♀️
                  </div>
                  {/* Tail gradient */}
                  <div className="w-24 h-16 rounded-b-full gradient-mermaid-tail opacity-80 -mt-2" />
                  {/* Name tag */}
                  <div className="mt-4 px-4 py-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-sm font-bold">
                    Michelle — Your Funding Guide
                  </div>
                </div>

                {/* Floating Q-Bot */}
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-[#00FFFF]/20 border-2 border-[#00FFFF]/50 flex items-center justify-center animate-float glow-aqua">
                  <Zap className="w-7 h-7 text-[#00FFFF]" />
                  <div className="absolute -top-1 -right-1 text-xs">👑</div>
                </div>

                {/* Floating stat cards */}
                <div className="absolute -left-8 top-1/4 cyber-card p-3 text-center min-w-[100px] animate-float stagger-2">
                  <div className="text-[#00FFFF] font-bold text-xl">50+</div>
                  <div className="text-[#F0F0FF]/60 text-xs">Apps/Batch</div>
                </div>
                <div className="absolute -right-8 bottom-1/4 cyber-card p-3 text-center min-w-[100px] animate-float stagger-4">
                  <div className="text-[#D4AF37] font-bold text-xl">$2M+</div>
                  <div className="text-[#F0F0FF]/60 text-xs">Discovered</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ───────────────────────────────────────────────────────── */}
      <section className="border-y border-[#4169E1]/20 bg-[#0D0D2B]/50 py-8">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="text-center animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className="text-[#00FFFF]">{stat.icon}</span>
                  <span className="text-3xl font-extrabold gradient-text-ocean">{stat.value}</span>
                </div>
                <div className="text-[#F0F0FF]/60 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ───────────────────────────────────────────────────── */}
      <section id="features" className="py-24">
        <div className="container">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#BF00FF]/15 border border-[#BF00FF]/30 text-[#BF00FF] text-sm font-semibold mb-4">
              <Star className="w-4 h-4" /> Platform Features
            </div>
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              Everything You Need to{" "}
              <span className="gradient-text-ocean">Secure Funding</span>
            </h2>
            <p className="text-[#F0F0FF]/60 max-w-2xl mx-auto text-lg">
              From discovery to funded — FundingPilot automates every step of your business funding journey.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <div
                key={i}
                className={`cyber-card p-6 animate-fade-in-up stagger-${i + 1}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  feat.color === "blue" ? "bg-[#4169E1]/20 text-[#4169E1] border border-[#4169E1]/30" :
                  feat.color === "purple" ? "bg-[#BF00FF]/20 text-[#BF00FF] border border-[#BF00FF]/30" :
                  feat.color === "aqua" ? "bg-[#00FFFF]/20 text-[#00FFFF] border border-[#00FFFF]/30" :
                  "bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30"
                }`}>
                  {feat.icon}
                </div>
                <h3 className="font-bold text-lg mb-2 text-[#F0F0FF]">{feat.title}</h3>
                <p className="text-[#F0F0FF]/60 text-sm leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Funding Types ────────────────────────────────────────────────────── */}
      <section id="funding-types" className="py-20 bg-[#0D0D2B]/50 border-y border-[#4169E1]/10">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold mb-3" style={{ fontFamily: "Space Grotesk" }}>
              We Find <span className="gradient-text-aqua">Every Type</span> of Funding
            </h2>
            <p className="text-[#F0F0FF]/60">Our AI searches across all major funding categories for your business.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {fundingTypes.map((type, i) => (
              <div key={i} className="cyber-card px-6 py-4 flex items-center gap-3 min-w-[200px] animate-fade-in-up" style={{ animationDelay: `${i * 0.07}s` }}>
                <span className="text-2xl">{type.icon}</span>
                <div>
                  <div className="font-semibold text-[#F0F0FF] text-sm">{type.label}</div>
                  <div className="text-[#F0F0FF]/50 text-xs">{type.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              From Profile to <span className="gradient-text-ocean">Funded</span> in 4 Steps
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6 relative">
            {[
              { step: "01", title: "Build Your Profile", desc: "Complete your business onboarding and upload credentials.", icon: <Users className="w-6 h-6" /> },
              { step: "02", title: "AI Discovers Matches", desc: "FundingPilot AI finds and scores the best opportunities for you.", icon: <Target className="w-6 h-6" /> },
              { step: "03", title: "Bulk Apply", desc: "Submit up to 50 tailored applications with one click.", icon: <Rocket className="w-6 h-6" /> },
              { step: "04", title: "Track & Follow Up", desc: "Monitor responses and let AI handle all follow-up emails.", icon: <TrendingUp className="w-6 h-6" /> },
            ].map((step, i) => (
              <div key={i} className="relative animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="cyber-card p-6 text-center h-full">
                  <div className="text-[#4169E1]/40 font-black text-4xl mb-3" style={{ fontFamily: "Space Grotesk" }}>{step.step}</div>
                  <div className="w-12 h-12 rounded-xl bg-[#4169E1]/20 border border-[#4169E1]/30 flex items-center justify-center text-[#4169E1] mx-auto mb-4">
                    {step.icon}
                  </div>
                  <h3 className="font-bold text-[#F0F0FF] mb-2">{step.title}</h3>
                  <p className="text-[#F0F0FF]/55 text-sm">{step.desc}</p>
                </div>
                {i < 3 && (
                  <div className="hidden md:flex absolute top-1/2 -right-3 z-10 w-6 h-6 rounded-full bg-[#4169E1] items-center justify-center">
                    <ArrowRight className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 gradient-ocean-royale opacity-10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#4169E1]/20 blur-3xl rounded-full" />
        <div className="container relative text-center">
          {/* Michelle mascot accent */}
          <div className="flex justify-center mb-8">
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-[#4169E1]/30 to-[#BF00FF]/30 border-2 border-[#D4AF37]/50 flex items-center justify-center animate-float">
              <span className="text-4xl">🧜🏾‍♀️</span>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-lg">👑</div>
            </div>
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold mb-6" style={{ fontFamily: "Space Grotesk" }}>
            Ready to Unlock Your <span className="gradient-text-ocean">Funding Future?</span>
          </h2>
          <p className="text-[#F0F0FF]/70 text-lg mb-8 max-w-2xl mx-auto">
            Join the Q-Empire ecosystem and let AI do the heavy lifting. Your business deserves the funding it needs to scale.
          </p>
          {isAuthenticated ? (
            <button onClick={() => navigate("/dashboard")} className="btn-cyber text-lg px-10 py-4 flex items-center gap-3 mx-auto">
              <Rocket className="w-5 h-5" /> Launch FundingPilot
            </button>
          ) : (
            <button onClick={() => startLogin()} className="btn-cyber text-lg px-10 py-4 flex items-center gap-3 mx-auto">
              <Rocket className="w-5 h-5" /> Start for Free — No Credit Card
            </button>
          )}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#4169E1]/20 py-10 bg-[#0D0D2B]/50">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#00FFFF]" />
            </div>
            <span className="font-bold gradient-text-ocean">Q-Empire FundingPilot</span>
          </div>
          <p className="text-[#F0F0FF]/40 text-sm">
            © {new Date().getFullYear()} Q-Empire Automation Division. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-[#F0F0FF]/40 text-sm">
            <Crown className="w-4 h-4 text-[#D4AF37]" />
            <span>Powered by Q-Empire AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
