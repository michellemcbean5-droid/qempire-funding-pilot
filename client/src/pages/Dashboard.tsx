import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import FundingLayout from "@/components/FundingLayout";
import { useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import { useEffect } from "react";
import {
  Rocket, Send, DollarSign, TrendingUp, CheckCircle2,
  XCircle, Clock, Mail, Zap, ArrowRight, BarChart3, Star,
  Crown, Lock, Sparkles, Loader2, RefreshCw, ShieldCheck, ListChecks
} from "lucide-react";

const PLAN_LABELS: Record<string, { label: string; color: string }> = {
  starter: { label: "Starter", color: "text-[#4169E1]" },
  growth: { label: "Growth", color: "text-[#BF00FF]" },
  empire: { label: "Empire", color: "text-[#D4AF37]" },
};

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.getStats.useQuery();
  const { data: profile } = trpc.business.getProfile.useQuery();
  const { data: opportunities } = trpc.funding.getOpportunities.useQuery();
  const { data: applications } = trpc.applications.getAll.useQuery();
  const { data: plans } = trpc.stripe.getPlans.useQuery();
  const { data: automationTimeline, dataUpdatedAt: timelineUpdatedAt, refetch: refetchTimeline } = trpc.automation.getTimeline.useQuery(undefined, { refetchInterval: 15000 });
  const { data: consents, refetch: refetchConsents } = trpc.automation.getConsents.useQuery();
  const [, navigate] = useLocation();
  const search = useSearch();

  const createCheckout = trpc.stripe.createCheckout.useMutation({
    onSuccess: (data) => {
      toast.info("Redirecting to secure checkout...");
      window.open(data.url, "_blank");
    },
    onError: (e) => toast.error(e.message),
  });

  const setConsent = trpc.automation.setConsent.useMutation({
    onSuccess: () => {
      refetchConsents();
      refetchTimeline();
      toast.success("Automation permission updated.");
    },
    onError: (error) => toast.error(error.message),
  });

  // Show success toast if redirected from Stripe
  useEffect(() => {
    if (search.includes("subscribed=true")) {
      toast.success("Welcome to FundingPilot! Your subscription is active.", {
        description: "Your autopilot is ready. Start by completing your business profile.",
      });
    }
  }, [search]);

  const recentOpps = (opportunities ?? []).slice(0, 5);
  const recentApps = (applications ?? []).slice(0, 5);
  const activities = automationTimeline?.activities ?? [];
  const awaitingReview = (automationTimeline?.applications ?? []).filter(app => app.authorizationStatus === "awaiting_client_review").length;
  const queuedOutreach = (automationTimeline?.emails ?? []).filter(email => email.status === "queued").length;
  const activeFollowUps = (automationTimeline?.emails ?? []).filter(email => ["sent", "opened"].includes(email.status ?? "")).length;
  const consentByScope = new Map((consents ?? []).map(consent => [consent.scope, consent.isGranted]));

  const statCards = [
    { label: "Opportunities Found", value: stats?.opportunities ?? 0, icon: <Target className="w-5 h-5" />, color: "blue", sub: `${stats?.hotOpportunities ?? 0} high-match` },
    { label: "Applications Sent", value: stats?.applications ?? 0, icon: <Rocket className="w-5 h-5" />, color: "purple", sub: `${stats?.approved ?? 0} approved` },
    { label: "Emails Sent", value: stats?.emails ?? 0, icon: <Send className="w-5 h-5" />, color: "aqua", sub: `${stats?.emailsReplied ?? 0} replied` },
    { label: "Approved Funding", value: `$${(stats?.approvedValue ?? 0).toLocaleString()}`, icon: <DollarSign className="w-5 h-5" />, color: "gold", sub: "estimated value" },
  ];

  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: "bg-[#4169E1]/20", text: "text-[#4169E1]", border: "border-[#4169E1]/30" },
    purple: { bg: "bg-[#BF00FF]/20", text: "text-[#BF00FF]", border: "border-[#BF00FF]/30" },
    aqua: { bg: "bg-[#00FFFF]/20", text: "text-[#00FFFF]", border: "border-[#00FFFF]/30" },
    gold: { bg: "bg-[#D4AF37]/20", text: "text-[#D4AF37]", border: "border-[#D4AF37]/30" },
  };

  return (
    <FundingLayout title="My Funding Dashboard">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Welcome Banner */}
        <div className="cyber-card p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#4169E1]/10 to-transparent" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🧜🏾‍♀️</span>
              <div>
                <h2 className="text-xl font-bold text-[#F0F0FF]">
                  {profile?.companyName ? `Welcome, ${profile.companyName}!` : "Welcome to FundingPilot!"}
                </h2>
                <p className="text-[#F0F0FF]/60 text-sm">
                  {profile?.isOnboarded
                    ? "Your funding autopilot is active. Let's secure some capital."
                    : "Complete your business profile to activate AI funding discovery."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {!profile?.isOnboarded && (
                <button onClick={() => navigate("/onboarding")} className="btn-cyber text-sm px-5 py-2">
                  Complete Profile
                </button>
              )}
              <button onClick={() => navigate("/discover")} className="btn-aqua text-sm px-5 py-2 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Discover Funding
              </button>
            </div>
          </div>
        </div>

        {/* Upgrade Banner — shown when no profile or not onboarded */}
        {!profile?.isOnboarded && (
          <div className="cyber-card border-[#D4AF37]/40 p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/30 flex items-center justify-center flex-shrink-0">
                <Crown className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#F0F0FF] mb-1">Unlock Your Full Funding Autopilot</h3>
                <p className="text-[#F0F0FF]/60 text-sm">Choose a plan to activate AI discovery, bulk applications, and automated outreach for your business.</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {(plans ?? []).map(plan => (
                  <button
                    key={plan.key}
                    onClick={() => createCheckout.mutate({ planKey: plan.key as "starter" | "growth" | "empire" })}
                    disabled={createCheckout.isPending}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${
                      plan.key === "growth"
                        ? "bg-[#BF00FF]/20 border-[#BF00FF]/50 text-[#BF00FF] hover:bg-[#BF00FF]/30"
                        : "bg-[#0D0D2B] border-[#4169E1]/30 text-[#F0F0FF]/70 hover:border-[#4169E1]/60"
                    }`}
                  >
                    {createCheckout.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : `${plan.name} — $${(plan.price / 100).toFixed(0)}/mo`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => {
            const c = colorMap[card.color];
            return (
              <div key={i} className={`stat-card animate-fade-in-up stagger-${i + 1}`}>
                <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center ${c.text} mb-3`}>
                  {card.icon}
                </div>
                <div className="text-2xl font-extrabold text-[#F0F0FF] mb-0.5">{isLoading ? "—" : card.value}</div>
                <div className="text-xs text-[#F0F0FF]/60 font-medium">{card.label}</div>
                <div className="text-xs text-[#F0F0FF]/40 mt-1">{card.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Pipeline Overview */}
        <div className="cyber-card p-6">
          <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#4169E1]" /> Your Application Pipeline
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { label: "Discovered", count: stats?.opportunities ?? 0, color: "bg-[#F0F0FF]/20", icon: <Star className="w-3.5 h-3.5" /> },
              { label: "Applied", count: stats?.submitted ?? 0, color: "bg-[#4169E1]", icon: <Rocket className="w-3.5 h-3.5" /> },
              { label: "Pending", count: Math.max(0, (stats?.applications ?? 0) - (stats?.submitted ?? 0) - (stats?.approved ?? 0) - (stats?.rejected ?? 0)), color: "bg-[#D4AF37]", icon: <Clock className="w-3.5 h-3.5" /> },
              { label: "Approved", count: stats?.approved ?? 0, color: "bg-green-500", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
              { label: "Rejected", count: stats?.rejected ?? 0, color: "bg-red-500", icon: <XCircle className="w-3.5 h-3.5" /> },
            ].map((stage, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="cyber-card px-4 py-3 text-center min-w-[90px]">
                  <div className={`w-7 h-7 rounded-full ${stage.color} flex items-center justify-center text-white mx-auto mb-1`}>{stage.icon}</div>
                  <div className="text-lg font-bold text-[#F0F0FF]">{stage.count}</div>
                  <div className="text-xs text-[#F0F0FF]/50">{stage.label}</div>
                </div>
                {i < 4 && <ArrowRight className="w-4 h-4 text-[#4169E1]/40 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>

        {/* Live Automation Progress */}
        <div className="cyber-card p-6 relative overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-56 bg-gradient-to-l from-[#00FFFF]/5 to-transparent pointer-events-none" />
          <div className="relative flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
            <div>
              <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2">
                <ListChecks className="w-5 h-5 text-[#00FFFF]" /> Automation Progress Tracker
              </h3>
              <p className="text-xs text-[#F0F0FF]/50 mt-1">Live status refreshes every 15 seconds. Actions remain reviewable, authorized, and evidence-based.</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#00FFFF]">
              <RefreshCw className="w-3.5 h-3.5" />
              {timelineUpdatedAt ? `Updated ${new Date(timelineUpdatedAt).toLocaleTimeString()}` : "Connecting to activity feed"}
            </div>
          </div>

          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {[
              { label: "Drafts Awaiting Review", value: awaitingReview, icon: <FileCheckIcon />, color: "purple" },
              { label: "Outreach Queued", value: queuedOutreach, icon: <Mail className="w-4 h-4" />, color: "aqua" },
              { label: "Follow-Ups Active", value: activeFollowUps, icon: <Clock className="w-4 h-4" />, color: "gold" },
              { label: "Delivery Verified", value: (automationTimeline?.applications ?? []).filter(app => Boolean(app.deliveryEvidenceUrl)).length, icon: <ShieldCheck className="w-4 h-4" />, color: "blue" },
            ].map((metric, index) => {
              const c = colorMap[metric.color];
              return (
                <div key={index} className="rounded-xl bg-[#0A0A1A] border border-[#4169E1]/15 p-3">
                  <div className={`w-7 h-7 rounded-lg ${c.bg} ${c.text} border ${c.border} flex items-center justify-center mb-2`}>{metric.icon}</div>
                  <div className="text-xl font-extrabold text-[#F0F0FF]">{metric.value}</div>
                  <div className="text-xs text-[#F0F0FF]/50 leading-snug">{metric.label}</div>
                </div>
              );
            })}
          </div>

          <div className="relative rounded-xl border border-[#4169E1]/15 bg-[#0A0A1A] divide-y divide-[#4169E1]/10">
            {activities.length === 0 ? (
              <div className="p-5 text-center text-sm text-[#F0F0FF]/45">
                <Zap className="w-5 h-5 mx-auto text-[#00FFFF]/50 mb-2" />
                Your automation activity will appear here as FundingPilot researches, prepares, and tracks your workflow.
              </div>
            ) : activities.slice(0, 6).map(activity => {
              const state = {
                queued: { label: "Queued", cls: "text-[#F0F0FF]/60", dot: "bg-[#F0F0FF]/40" },
                processing: { label: "Processing", cls: "text-[#00FFFF]", dot: "bg-[#00FFFF]" },
                awaiting_client_review: { label: "Review Required", cls: "text-[#D4AF37]", dot: "bg-[#D4AF37]" },
                authorized: { label: "Authorized", cls: "text-[#4169E1]", dot: "bg-[#4169E1]" },
                scheduled: { label: "Scheduled", cls: "text-[#BF00FF]", dot: "bg-[#BF00FF]" },
                sent_or_submitted: { label: "Delivery Pending", cls: "text-[#4169E1]", dot: "bg-[#4169E1]" },
                delivery_verified: { label: "Delivery Verified", cls: "text-green-400", dot: "bg-green-400" },
                opened: { label: "Opened", cls: "text-[#00FFFF]", dot: "bg-[#00FFFF]" },
                replied: { label: "Reply Received", cls: "text-green-400", dot: "bg-green-400" },
                failed: { label: "Needs Attention", cls: "text-red-400", dot: "bg-red-400" },
                paused: { label: "Paused", cls: "text-[#F0F0FF]/50", dot: "bg-[#F0F0FF]/40" },
                complete: { label: "Complete", cls: "text-green-400", dot: "bg-green-400" },
              }[activity.stage];
              return (
                <div key={activity.id} className="flex items-start gap-3 p-3.5">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${state.dot}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#F0F0FF]">{activity.title}</div>
                    {activity.detail && <div className="text-xs text-[#F0F0FF]/50 mt-0.5 line-clamp-2">{activity.detail}</div>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className={`text-xs font-semibold ${state.cls}`}>{state.label}</div>
                    <div className="text-[11px] text-[#F0F0FF]/35 mt-0.5">{new Date(activity.createdAt).toLocaleString()}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Client Authorization Controls */}
        <div className="cyber-card p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
            <div>
              <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-[#D4AF37]" /> Your Automation Permissions</h3>
              <p className="text-xs text-[#F0F0FF]/50 mt-1">Set once, review anytime. Permissions never create a false claim of delivery or approval.</p>
            </div>
            {!profile?.isOnboarded && <span className="text-xs text-[#D4AF37]">Complete your profile to activate permissions.</span>}
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {[
              { scope: "application_drafting" as const, title: "Application Drafting", detail: "Generate tailored drafts from the business facts you approve." },
              { scope: "outreach_sending" as const, title: "Outreach Delivery", detail: "Queue approved outreach for a connected, consent-safe sender." },
              { scope: "external_submission" as const, title: "External Submission", detail: "Authorize the next supported, evidence-tracked submission workflow." },
            ].map(permission => {
              const granted = Boolean(consentByScope.get(permission.scope));
              return (
                <div key={permission.scope} className="rounded-xl border border-[#4169E1]/15 bg-[#0A0A1A] p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="text-sm font-semibold text-[#F0F0FF]">{permission.title}</div>
                      <div className="text-xs text-[#F0F0FF]/50 leading-relaxed mt-1">{permission.detail}</div>
                    </div>
                    <button
                      aria-label={`Toggle ${permission.title}`}
                      disabled={!profile?.isOnboarded || setConsent.isPending}
                      onClick={() => setConsent.mutate({
                        scope: permission.scope,
                        isGranted: !granted,
                        attestation: granted ? "Client revoked this automation permission." : "Client authorizes this FundingPilot automation scope and will review material business facts before external action.",
                      })}
                      className={`relative w-11 h-6 rounded-full transition-colors disabled:opacity-40 ${granted ? "bg-[#4169E1]" : "bg-[#F0F0FF]/15"}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${granted ? "translate-x-6" : "translate-x-1"}`} />
                    </button>
                  </div>
                  <div className={`text-[11px] font-semibold ${granted ? "text-green-400" : "text-[#F0F0FF]/40"}`}>{granted ? "AUTHORIZED" : "NOT AUTHORIZED"}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-column: Recent Opportunities + Recent Applications */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="cyber-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#4169E1]" /> Top Opportunities
              </h3>
              <button onClick={() => navigate("/discover")} className="text-xs text-[#00FFFF] hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {recentOpps.length === 0 ? (
              <div className="text-center py-8 text-[#F0F0FF]/40 text-sm">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No opportunities yet — run AI discovery!
              </div>
            ) : (
              <div className="space-y-3">
                {recentOpps.map(opp => (
                  <div key={opp.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                    <div className="w-8 h-8 rounded-lg bg-[#4169E1]/20 flex items-center justify-center flex-shrink-0">
                      <Target className="w-4 h-4 text-[#4169E1]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#F0F0FF] truncate">{opp.name}</div>
                      <div className="text-xs text-[#F0F0FF]/40">{opp.organization} · {opp.amount}</div>
                    </div>
                    <div className="text-xs font-bold text-green-400">{opp.matchScore}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cyber-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[#BF00FF]" /> Recent Applications
              </h3>
              <button onClick={() => navigate("/applications")} className="text-xs text-[#00FFFF] hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {recentApps.length === 0 ? (
              <div className="text-center py-8 text-[#F0F0FF]/40 text-sm">
                <Rocket className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No applications yet — use Bulk Apply!
              </div>
            ) : (
              <div className="space-y-3">
                {recentApps.map(app => (
                  <div key={app.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      app.status === "approved" ? "bg-green-400" :
                      app.status === "rejected" ? "bg-red-400" :
                      app.status === "submitted" ? "bg-[#4169E1]" : "bg-[#D4AF37]"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#F0F0FF]">Application #{app.id}</div>
                      <div className="text-xs text-[#F0F0FF]/40">
                        {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : "Draft"} · Est. ${parseFloat(String(app.estimatedValue ?? "0")).toLocaleString()}
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border ${
                      app.status === "approved" ? "text-green-400 border-green-400/30 bg-green-400/10" :
                      app.status === "rejected" ? "text-red-400 border-red-400/30 bg-red-400/10" :
                      app.status === "submitted" ? "text-[#4169E1] border-[#4169E1]/30 bg-[#4169E1]/10" :
                      "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10"
                    }`}>{app.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Discover Funding", icon: <Target className="w-5 h-5" />, path: "/discover", color: "blue" },
            { label: "Bulk Apply", icon: <Rocket className="w-5 h-5" />, path: "/applications", color: "purple" },
            { label: "Send Outreach", icon: <Send className="w-5 h-5" />, path: "/outreach", color: "aqua" },
            { label: "Follow-Ups", icon: <Mail className="w-5 h-5" />, path: "/followups", color: "gold" },
          ].map((action, i) => {
            const c = colorMap[action.color];
            return (
              <button
                key={i}
                onClick={() => navigate(action.path)}
                className={`cyber-card p-4 flex flex-col items-center gap-2 text-center hover:scale-[1.02] transition-transform animate-fade-in-up stagger-${i + 1}`}
              >
                <div className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center ${c.text}`}>
                  {action.icon}
                </div>
                <span className="text-xs font-semibold text-[#F0F0FF]/80">{action.label}</span>
              </button>
            );
          })}
        </div>

        {/* Q-Empire Support Banner */}
        <div className="cyber-card-purple p-5 flex items-center gap-4">
          <span className="text-3xl flex-shrink-0">🧜🏾‍♀️</span>
          <div className="flex-1">
            <div className="font-bold text-[#F0F0FF] mb-1">Need help? Q-Empire is here.</div>
            <div className="text-[#F0F0FF]/60 text-sm">Our team is ready to support your funding journey. Reach out anytime.</div>
          </div>
          <a
            href="mailto:support@qempireai.com"
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#BF00FF]/40 text-[#BF00FF] hover:bg-[#BF00FF]/10 transition-all text-sm font-medium whitespace-nowrap"
          >
            <Mail className="w-4 h-4" /> Contact Support
          </a>
        </div>
      </div>
    </FundingLayout>
  );
}

// Local SVG component to avoid import conflict
function Target(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function FileCheckIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}
