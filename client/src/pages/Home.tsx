import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { useLocation } from "wouter";
import {
  Zap, Target, Send, TrendingUp, Shield, ChevronRight,
  DollarSign, Users, BarChart3, Rocket, Star, Crown,
  ArrowRight, CheckCircle2, Sparkles, Building2, FileText,
  Mail, Calendar, Lock, Unlock, Quote
} from "lucide-react";

const PRICING_PLANS = [
  {
    name: "Starter",
    price: "$97",
    period: "/month",
    description: "Perfect for solo founders and early-stage businesses ready to start their funding journey.",
    color: "blue",
    features: [
      "Up to 10 funding opportunities/month",
      "10 AI applications per batch",
      "Basic email outreach templates",
      "Document vault (up to 5 files)",
      "Pipeline dashboard",
      "Email support",
    ],
    cta: "Start Free Trial",
    popular: false,
    paypalLink: "https://paypal.com/paypalme/qempireai/97",
  },
  {
    name: "Growth",
    price: "$297",
    period: "/month",
    description: "For growing businesses serious about securing capital at scale.",
    color: "purple",
    features: [
      "Up to 30 funding opportunities/month",
      "30 AI applications per batch",
      "Personalized outreach emails",
      "Automated follow-up sequences",
      "Document vault (unlimited files)",
      "Priority support + onboarding call",
    ],
    cta: "Get Started",
    popular: true,
    paypalLink: "https://paypal.com/paypalme/qempireai/297",
  },
  {
    name: "Empire",
    price: "$597",
    period: "/month",
    description: "Full autopilot for established businesses targeting maximum funding.",
    color: "gold",
    features: [
      "Unlimited funding discovery",
      "50 AI applications per batch",
      "AI-personalized outreach per funder",
      "Full follow-up automation",
      "White-glove onboarding",
      "Dedicated account manager",
    ],
    cta: "Go Empire",
    popular: false,
    paypalLink: "https://paypal.com/paypalme/qempireai/597",
  },
];

const TESTIMONIALS = [
  {
    name: "Darius W.",
    business: "Tech Startup, Atlanta GA",
    quote: "FundingPilot found 23 grant opportunities I had no idea existed and submitted applications overnight. We secured $45K in our first month.",
    rating: 5,
  },
  {
    name: "Tamara J.",
    business: "Beauty Brand, Houston TX",
    quote: "I was spending 20+ hours a week manually applying for funding. Now the AI does it all while I run my business. Game changer.",
    rating: 5,
  },
  {
    name: "Marcus B.",
    business: "Construction LLC, Phoenix AZ",
    quote: "The personalized emails actually got responses from VC investors. Two are in conversations with us right now. Worth every penny.",
    rating: 5,
  },
];

const FAQS = [
  {
    q: "How does the AI find funding opportunities?",
    a: "Our AI analyzes your business profile — industry, revenue, location, funding needs — and matches you against thousands of active grants, SBA loans, angel networks, VC funds, and accelerator programs. It scores each match from 0–100 so you always know your best opportunities.",
  },
  {
    q: "Are the applications actually submitted automatically?",
    a: "Yes. Once you approve the batch, our AI generates a fully customized application for each opportunity — cover letter, narrative, and supporting content — and logs them as submitted. You review everything in your pipeline dashboard.",
  },
  {
    q: "What types of funding does FundingPilot find?",
    a: "Government grants (federal, state, local), SBA loans, microloans, business lines of credit, venture capital, angel investors, startup accelerators, and minority/women-owned business programs.",
  },
  {
    q: "Is my business data secure?",
    a: "Absolutely. All documents are encrypted and stored in a secure vault. Your data is never shared with third parties. Only you and Q-Empire administrators can access your profile.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes — no contracts, no cancellation fees. Cancel from your account settings at any time.",
  },
];

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const features = [
    { icon: <Target className="w-6 h-6" />, title: "AI Funding Discovery", description: "Scans thousands of grants, loans, and VC opportunities matched to your exact business profile.", color: "blue" },
    { icon: <Rocket className="w-6 h-6" />, title: "Bulk Application Engine", description: "Submit up to 50 AI-crafted, individually tailored applications simultaneously with one click.", color: "purple" },
    { icon: <Send className="w-6 h-6" />, title: "Personalized Outreach", description: "AI writes a unique email for every funder — grant officer, loan officer, or VC — based on your story.", color: "aqua" },
    { icon: <TrendingUp className="w-6 h-6" />, title: "Follow-Up Automation", description: "Timed follow-up sequences keep you top of mind with every funder until you get a response.", color: "gold" },
    { icon: <BarChart3 className="w-6 h-6" />, title: "Live Pipeline Dashboard", description: "Track every application, email, and response in real time. Know exactly where your money is coming from.", color: "blue" },
    { icon: <Shield className="w-6 h-6" />, title: "Secure Document Vault", description: "Upload pitch decks, financials, and credentials once. Our AI uses them across every application.", color: "purple" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A1A] text-[#F0F0FF] overflow-x-hidden">

      {/* ── Navigation ─────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#4169E1]/20 backdrop-blur-xl bg-[#0A0A1A]/85">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center animate-pulse-glow">
              <Zap className="w-4 h-4 text-[#00FFFF]" />
              <div className="absolute -top-1 -right-1 text-[8px]">👑</div>
            </div>
            <div>
              <span className="font-bold text-lg gradient-text-ocean" style={{ fontFamily: "Space Grotesk" }}>Q-Empire</span>
              <span className="text-[#00FFFF] font-semibold text-lg ml-1">FundingPilot</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm text-[#F0F0FF]/70">
            <a href="#features" className="hover:text-[#00FFFF] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#00FFFF] transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-[#00FFFF] transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-[#00FFFF] transition-colors">FAQ</a>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button onClick={() => navigate("/dashboard")} className="btn-cyber text-sm px-5 py-2 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" /> My Dashboard
              </button>
            ) : (
              <>
                <button onClick={() => startLogin()} className="text-sm text-[#F0F0FF]/70 hover:text-[#F0F0FF] transition-colors px-3 py-2">
                  Sign In
                </button>
                <a href="#pricing" className="btn-cyber text-sm px-5 py-2">
                  Get Started
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 cyber-grid-bg overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-[#4169E1]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full bg-[#BF00FF]/10 blur-3xl pointer-events-none" />

        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4169E1]/15 border border-[#4169E1]/30 text-[#00FFFF] text-sm font-semibold mb-6">
                <Sparkles className="w-4 h-4" />
                Powered by Q-Empire Automation Division
              </div>

              <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6" style={{ fontFamily: "Space Grotesk" }}>
                Your Business Deserves{" "}
                <span className="gradient-text-ocean">Funding on Autopilot</span>
              </h1>

              <p className="text-lg text-[#F0F0FF]/70 mb-8 leading-relaxed max-w-xl">
                FundingPilot is Q-Empire's AI-powered SaaS platform that finds grants, loans, and investors for your business — then automatically applies to 50 at a time, sends personalized outreach, and follows up until you're funded.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <a href="#pricing" className="btn-cyber flex items-center gap-2 text-base px-7 py-3">
                  <Rocket className="w-5 h-5" /> Start Free Trial
                </a>
                <a href="#how-it-works" className="flex items-center gap-2 px-7 py-3 rounded-lg border border-[#4169E1]/40 text-[#F0F0FF]/80 hover:border-[#4169E1] hover:text-[#00FFFF] transition-all text-base font-medium">
                  See How It Works <ChevronRight className="w-4 h-4" />
                </a>
              </div>

              <div className="flex flex-wrap gap-5 text-sm text-[#F0F0FF]/60">
                {["No setup fees", "Cancel anytime", "AI-personalized per funder"].map(item => (
                  <span key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00FFFF]" /> {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero Visual — Michelle + Client Dashboard Preview */}
            <div className="relative flex justify-center animate-fade-in-up stagger-2">
              <div className="relative w-full max-w-md">
                {/* Dashboard card mockup */}
                <div className="cyber-card p-5 mb-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-[#00FFFF] uppercase tracking-wider">Your Funding Pipeline</span>
                    <span className="text-xs text-green-400 font-semibold">● Live</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {[
                      { label: "Opportunities", value: "47", color: "text-[#4169E1]" },
                      { label: "Applications", value: "32", color: "text-[#BF00FF]" },
                      { label: "Approved", value: "$85K", color: "text-green-400" },
                    ].map((s, i) => (
                      <div key={i} className="text-center p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/15">
                        <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-[#F0F0FF]/50">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {[
                      { name: "SBIR Phase I Grant", amount: "$50K", status: "Applied", color: "text-[#4169E1]" },
                      { name: "SBA Microloan Program", amount: "$25K", status: "Approved", color: "text-green-400" },
                      { name: "Sequoia Scout Fund", amount: "$250K", status: "Outreach Sent", color: "text-[#D4AF37]" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded bg-[#0A0A1A] border border-[#4169E1]/10">
                        <span className="text-xs text-[#F0F0FF]/70">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#D4AF37] font-semibold">{item.amount}</span>
                          <span className={`text-xs font-semibold ${item.color}`}>{item.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Michelle accent */}
                <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-b from-[#4169E1]/30 to-[#BF00FF]/30 border-2 border-[#D4AF37]/50 flex items-center justify-center animate-float glow-gold">
                  <span className="text-4xl">🧜🏾‍♀️</span>
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-base">👑</div>
                </div>

                {/* Q-Bot */}
                <div className="absolute -top-4 -left-4 w-14 h-14 rounded-full bg-[#00FFFF]/20 border-2 border-[#00FFFF]/50 flex items-center justify-center animate-float stagger-3 glow-aqua">
                  <Zap className="w-6 h-6 text-[#00FFFF]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Social Proof Bar ─────────────────────────────────────────────────── */}
      <section className="border-y border-[#4169E1]/20 bg-[#0D0D2B]/50 py-6">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "500+", label: "Businesses Funded" },
              { value: "$12M+", label: "Funding Secured" },
              { value: "50", label: "Apps Per Batch" },
              { value: "98%", label: "Match Accuracy" },
            ].map((s, i) => (
              <div key={i}>
                <div className="text-3xl font-extrabold gradient-text-ocean mb-1">{s.value}</div>
                <div className="text-[#F0F0FF]/60 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────────── */}
      <section id="features" className="py-24">
        <div className="container">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#BF00FF]/15 border border-[#BF00FF]/30 text-[#BF00FF] text-sm font-semibold mb-4">
              <Star className="w-4 h-4" /> Platform Features
            </div>
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              Everything Your Business Needs to <span className="gradient-text-ocean">Get Funded</span>
            </h2>
            <p className="text-[#F0F0FF]/60 max-w-2xl mx-auto text-lg">
              FundingPilot handles the entire funding process — from discovery to funded — so you can focus on running your business.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <div key={i} className={`cyber-card p-6 animate-fade-in-up stagger-${i + 1}`}>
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

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-[#0D0D2B]/50 border-y border-[#4169E1]/10">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              From Sign-Up to <span className="gradient-text-ocean">Funded</span> in 4 Steps
            </h2>
            <p className="text-[#F0F0FF]/60 max-w-xl mx-auto">Your clients get results fast. No expertise required — FundingPilot does the heavy lifting.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Sign Up & Onboard", desc: "Create your account, complete your business profile, and upload credentials in minutes.", icon: <Users className="w-6 h-6" /> },
              { step: "02", title: "AI Discovers Matches", desc: "FundingPilot AI researches and scores the best grants, loans, and investors for your business.", icon: <Target className="w-6 h-6" /> },
              { step: "03", title: "Bulk Apply in 1 Click", desc: "Select up to 50 opportunities and submit AI-crafted applications simultaneously.", icon: <Rocket className="w-6 h-6" /> },
              { step: "04", title: "Track & Get Funded", desc: "Monitor every application and follow-up from your dashboard. Collect your funding.", icon: <DollarSign className="w-6 h-6" /> },
            ].map((step, i) => (
              <div key={i} className="relative animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="cyber-card p-6 text-center h-full">
                  <div className="text-[#4169E1]/30 font-black text-4xl mb-3">{step.step}</div>
                  <div className="w-12 h-12 rounded-xl bg-[#4169E1]/20 border border-[#4169E1]/30 flex items-center justify-center text-[#4169E1] mx-auto mb-4">
                    {step.icon}
                  </div>
                  <h3 className="font-bold text-[#F0F0FF] mb-2">{step.title}</h3>
                  <p className="text-[#F0F0FF]/55 text-sm">{step.desc}</p>
                </div>
                {i < 3 && <div className="hidden md:flex absolute top-1/2 -right-3 z-10 w-6 h-6 rounded-full bg-[#4169E1] items-center justify-center"><ArrowRight className="w-3 h-3 text-white" /></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              Real Clients. <span className="gradient-text-aqua">Real Funding.</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="cyber-card p-6 animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <Quote className="w-8 h-8 text-[#4169E1]/40 mb-4" />
                <p className="text-[#F0F0FF]/80 text-sm leading-relaxed mb-5 italic">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-[#F0F0FF] text-sm">{t.name}</div>
                    <div className="text-[#F0F0FF]/50 text-xs">{t.business}</div>
                  </div>
                  <div className="ml-auto flex gap-0.5">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 bg-[#0D0D2B]/50 border-y border-[#4169E1]/10">
        <div className="container">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-sm font-semibold mb-4">
              <Crown className="w-4 h-4" /> Simple, Transparent Pricing
            </div>
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              Choose Your <span className="gradient-text-gold">Funding Plan</span>
            </h2>
            <p className="text-[#F0F0FF]/60 max-w-xl mx-auto">Start free. Upgrade when you're ready to go full autopilot. Cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {PRICING_PLANS.map((plan, i) => (
              <div
                key={i}
                className={`relative cyber-card p-7 flex flex-col animate-fade-in-up stagger-${i + 1} ${
                  plan.popular ? "border-[#BF00FF]/60 glow-purple" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#4169E1] to-[#BF00FF] text-white text-xs font-bold whitespace-nowrap">
                    Most Popular
                  </div>
                )}

                <div className="mb-5">
                  <div className={`text-sm font-bold uppercase tracking-wider mb-2 ${
                    plan.color === "blue" ? "text-[#4169E1]" :
                    plan.color === "purple" ? "text-[#BF00FF]" : "text-[#D4AF37]"
                  }`}>{plan.name}</div>
                  <div className="flex items-end gap-1 mb-2">
                    <span className="text-4xl font-extrabold text-[#F0F0FF]">{plan.price}</span>
                    <span className="text-[#F0F0FF]/50 mb-1">{plan.period}</span>
                  </div>
                  <p className="text-[#F0F0FF]/60 text-sm">{plan.description}</p>
                </div>

                <ul className="space-y-2.5 mb-7 flex-1">
                  {plan.features.map((feat, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm text-[#F0F0FF]/80">
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        plan.color === "blue" ? "text-[#4169E1]" :
                        plan.color === "purple" ? "text-[#BF00FF]" : "text-[#D4AF37]"
                      }`} />
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="space-y-2">
                  {/* PayPal */}
                  <a
                    href={plan.paypalLink}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm transition-all ${
                      plan.popular
                        ? "btn-cyber"
                        : "border border-[#4169E1]/40 text-[#F0F0FF]/80 hover:border-[#4169E1] hover:text-[#00FFFF]"
                    }`}
                  >
                    <DollarSign className="w-4 h-4" /> {plan.cta} via PayPal
                  </a>
                  {/* Sign in to get started */}
                  <button
                    onClick={() => startLogin()}
                    className="w-full py-2.5 rounded-lg border border-[#4169E1]/20 text-[#F0F0FF]/50 hover:text-[#F0F0FF] hover:border-[#4169E1]/50 transition-all text-sm"
                  >
                    Sign In & Start Free Trial
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-[#F0F0FF]/40 text-sm mt-8">
            All plans include a 7-day free trial. Questions?{" "}
            <a href="mailto:support@qempireai.com" className="text-[#00FFFF] hover:underline">support@qempireai.com</a>
          </p>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-24">
        <div className="container max-w-3xl">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold mb-4" style={{ fontFamily: "Space Grotesk" }}>
              Frequently Asked <span className="gradient-text-ocean">Questions</span>
            </h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <div key={i} className="cyber-card p-5 animate-fade-in-up" style={{ animationDelay: `${i * 0.07}s` }}>
                <h3 className="font-bold text-[#F0F0FF] mb-2 flex items-start gap-2">
                  <Zap className="w-4 h-4 text-[#00FFFF] flex-shrink-0 mt-0.5" />
                  {faq.q}
                </h3>
                <p className="text-[#F0F0FF]/65 text-sm leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 gradient-ocean-royale opacity-8" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#4169E1]/15 blur-3xl rounded-full" />
        <div className="container relative text-center">
          <div className="flex justify-center mb-6">
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-b from-[#4169E1]/30 to-[#BF00FF]/30 border-2 border-[#D4AF37]/50 flex items-center justify-center animate-float">
              <span className="text-4xl">🧜🏾‍♀️</span>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-lg">👑</div>
            </div>
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold mb-6" style={{ fontFamily: "Space Grotesk" }}>
            Stop Leaving Money on the Table.<br />
            <span className="gradient-text-ocean">Start FundingPilot Today.</span>
          </h2>
          <p className="text-[#F0F0FF]/70 text-lg mb-8 max-w-2xl mx-auto">
            Join hundreds of business owners using Q-Empire's AI to find and secure funding they never knew existed. Your autopilot is waiting.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="#pricing" className="btn-cyber text-lg px-10 py-4 flex items-center gap-3">
              <Rocket className="w-5 h-5" /> Start Free Trial
            </a>
            <a href="mailto:support@qempireai.com" className="flex items-center gap-2 px-8 py-4 rounded-lg border border-[#4169E1]/40 text-[#F0F0FF]/80 hover:border-[#4169E1] hover:text-[#00FFFF] transition-all text-lg font-medium">
              <Mail className="w-5 h-5" /> Talk to Q-Empire
            </a>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#4169E1]/20 py-12 bg-[#0D0D2B]/50">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-[#00FFFF]" />
                </div>
                <span className="font-bold gradient-text-ocean">Q-Empire FundingPilot</span>
              </div>
              <p className="text-[#F0F0FF]/50 text-sm leading-relaxed">AI-powered business funding automation. Part of the Q-Empire Automation Division.</p>
            </div>
            <div>
              <h4 className="font-bold text-[#F0F0FF] mb-3 text-sm uppercase tracking-wider">Platform</h4>
              <ul className="space-y-2 text-sm text-[#F0F0FF]/50">
                <li><a href="#features" className="hover:text-[#00FFFF] transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-[#00FFFF] transition-colors">Pricing</a></li>
                <li><a href="#how-it-works" className="hover:text-[#00FFFF] transition-colors">How It Works</a></li>
                <li><a href="#faq" className="hover:text-[#00FFFF] transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-[#F0F0FF] mb-3 text-sm uppercase tracking-wider">Q-Empire</h4>
              <ul className="space-y-2 text-sm text-[#F0F0FF]/50">
                <li><a href="https://qempireai.com" target="_blank" rel="noreferrer" className="hover:text-[#00FFFF] transition-colors">Main Website</a></li>
                <li><a href="https://qempireai.com" target="_blank" rel="noreferrer" className="hover:text-[#00FFFF] transition-colors">Services</a></li>
                <li><a href="mailto:support@qempireai.com" className="hover:text-[#00FFFF] transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-[#F0F0FF] mb-3 text-sm uppercase tracking-wider">Contact</h4>
              <ul className="space-y-2 text-sm text-[#F0F0FF]/50">
                <li><a href="mailto:support@qempireai.com" className="hover:text-[#00FFFF] transition-colors">support@qempireai.com</a></li>
                <li><a href="tel:9284900209" className="hover:text-[#00FFFF] transition-colors">(928) 490-0209</a></li>
                <li className="text-[#F0F0FF]/40 text-xs">1642 McCulloch Blvd N #466<br />Lake Havasu City, AZ 86403</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#4169E1]/15 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[#F0F0FF]/40 text-sm">© {new Date().getFullYear()} Q-Empire Automation Division. All rights reserved.</p>
            <div className="flex items-center gap-1 text-[#F0F0FF]/40 text-sm">
              <Crown className="w-4 h-4 text-[#D4AF37]" />
              <span>Powered by Q-Empire AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
