import { useState } from "react";
import { trpc } from "@/lib/trpc";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Target, Loader2, RefreshCw, ExternalLink, TrendingUp,
  DollarSign, Calendar, Building2, Star, Filter, Search,
  Zap, CheckCircle2
} from "lucide-react";

const TYPE_COLORS: Record<string, string> = {
  grant: "text-[#00FFFF] bg-[#00FFFF]/10 border-[#00FFFF]/30",
  loan: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  vc_investor: "text-[#BF00FF] bg-[#BF00FF]/10 border-[#BF00FF]/30",
  angel: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  accelerator: "text-[#2EC4B6] bg-[#2EC4B6]/10 border-[#2EC4B6]/30",
};

const TYPE_LABELS: Record<string, string> = {
  grant: "Grant",
  loan: "Loan",
  vc_investor: "VC Investor",
  angel: "Angel",
  accelerator: "Accelerator",
};

const STATUS_COLORS: Record<string, string> = {
  discovered: "text-[#F0F0FF]/60 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  applied: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  pending: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  approved: "text-green-400 bg-green-400/10 border-green-400/30",
  rejected: "text-red-400 bg-red-400/10 border-red-400/30",
  withdrawn: "text-[#F0F0FF]/30 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
};

export default function Discover() {
  const [discoverCount, setDiscoverCount] = useState(20);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { data: opportunities, refetch } = trpc.funding.getOpportunities.useQuery();
  const { data: profile } = trpc.business.getProfile.useQuery();

  const discover = trpc.funding.discover.useMutation({
    onSuccess: (data) => {
      toast.success(`Discovered ${data.count} funding opportunities!`);
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateStatus = trpc.funding.updateStatus.useMutation({
    onSuccess: () => refetch(),
    onError: (e) => toast.error(e.message),
  });

  const filtered = (opportunities ?? []).filter(opp => {
    const matchesFilter = filter === "all" || opp.type === filter;
    const matchesSearch = !search ||
      opp.name.toLowerCase().includes(search.toLowerCase()) ||
      (opp.organization ?? "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-[#D4AF37]";
    return "text-[#F0F0FF]/50";
  };

  return (
    <FundingLayout title="Discover Funding">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold gradient-text-ocean mb-1">AI Funding Discovery</h1>
            <p className="text-[#F0F0FF]/60 text-sm">
              {profile?.isOnboarded
                ? `Showing opportunities matched to ${profile.companyName}`
                : "Complete your business profile to get personalized matches."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              className="cyber-input w-28 text-sm"
              value={discoverCount}
              onChange={e => setDiscoverCount(parseInt(e.target.value))}
            >
              {[10, 20, 30, 50].map(n => <option key={n} value={n}>{n} results</option>)}
            </select>
            <button
              onClick={() => discover.mutate({ count: discoverCount })}
              disabled={discover.isPending || !profile?.isOnboarded}
              className="btn-cyber flex items-center gap-2"
            >
              {discover.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Discovering...</>
              ) : (
                <><Zap className="w-4 h-4" /> Discover Now</>
              )}
            </button>
          </div>
        </div>

        {!profile?.isOnboarded && (
          <div className="cyber-card-purple p-5 mb-6 flex items-center gap-4">
            <Target className="w-8 h-8 text-[#BF00FF] flex-shrink-0" />
            <div>
              <div className="font-semibold text-[#F0F0FF] mb-1">Complete Your Profile First</div>
              <div className="text-[#F0F0FF]/60 text-sm">Finish onboarding to unlock AI-powered funding discovery tailored to your business.</div>
            </div>
            <a href="/onboarding" className="btn-cyber text-sm px-4 py-2 ml-auto whitespace-nowrap">Go to Onboarding</a>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#F0F0FF]/40" />
            <input
              className="cyber-input pl-10"
              placeholder="Search opportunities..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["all", "grant", "loan", "vc_investor", "angel", "accelerator"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  filter === f
                    ? "bg-[#4169E1] border-[#4169E1] text-white"
                    : "bg-[#0D0D2B] border-[#4169E1]/20 text-[#F0F0FF]/60 hover:border-[#4169E1]/50"
                }`}
              >
                {f === "all" ? "All" : TYPE_LABELS[f]}
              </button>
            ))}
          </div>
        </div>

        {/* Selection bar */}
        {selectedIds.length > 0 && (
          <div className="cyber-card p-3 mb-4 flex items-center justify-between">
            <span className="text-sm text-[#00FFFF] font-semibold">{selectedIds.length} selected</span>
            <div className="flex gap-2">
              <a href="/applications" className="btn-cyber text-sm px-4 py-1.5">Apply to Selected</a>
              <button onClick={() => setSelectedIds([])} className="text-[#F0F0FF]/50 text-sm hover:text-[#F0F0FF] transition-colors">Clear</button>
            </div>
          </div>
        )}

        {/* Opportunities Grid */}
        {discover.isPending && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-[#4169E1]/20 border border-[#4169E1]/40 flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
              <Zap className="w-8 h-8 text-[#4169E1]" />
            </div>
            <p className="text-[#F0F0FF]/60 text-sm">AI is researching funding opportunities for your business...</p>
          </div>
        )}

        {!discover.isPending && filtered.length === 0 && (
          <div className="text-center py-16 cyber-card">
            <Target className="w-12 h-12 mx-auto mb-4 text-[#4169E1]/40" />
            <p className="text-[#F0F0FF]/60 mb-2">No opportunities found yet.</p>
            <p className="text-[#F0F0FF]/40 text-sm">Click "Discover Now" to let AI find funding matches for your business.</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((opp, i) => (
            <div
              key={opp.id}
              className={`cyber-card p-5 cursor-pointer transition-all animate-fade-in-up ${
                selectedIds.includes(opp.id) ? "border-[#4169E1] glow-blue" : ""
              }`}
              style={{ animationDelay: `${i * 0.04}s` }}
              onClick={() => toggleSelect(opp.id)}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-3">
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${TYPE_COLORS[opp.type] ?? ""}`}>
                  {TYPE_LABELS[opp.type]}
                </span>
                <div className="flex items-center gap-1">
                  <Star className={`w-3.5 h-3.5 ${getScoreColor(opp.matchScore ?? 0)}`} />
                  <span className={`text-xs font-bold ${getScoreColor(opp.matchScore ?? 0)}`}>{opp.matchScore}%</span>
                </div>
              </div>

              <h3 className="font-bold text-[#F0F0FF] text-sm mb-1 line-clamp-2">{opp.name}</h3>
              <p className="text-[#F0F0FF]/50 text-xs mb-3">{opp.organization}</p>

              <p className="text-[#F0F0FF]/60 text-xs mb-4 line-clamp-2">{opp.description}</p>

              <div className="space-y-1.5 mb-4">
                {opp.amount && (
                  <div className="flex items-center gap-2 text-xs text-[#F0F0FF]/60">
                    <DollarSign className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{opp.amount}</span>
                  </div>
                )}
                {opp.deadline && (
                  <div className="flex items-center gap-2 text-xs text-[#F0F0FF]/60">
                    <Calendar className="w-3.5 h-3.5 text-[#4169E1]" />
                    <span>{opp.deadline}</span>
                  </div>
                )}
              </div>

              {opp.matchReason && (
                <div className="bg-[#4169E1]/10 border border-[#4169E1]/20 rounded-lg p-2 mb-3">
                  <p className="text-xs text-[#00FFFF]/80 line-clamp-2">{opp.matchReason}</p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded text-xs border ${STATUS_COLORS[opp.status ?? "discovered"]}`}>
                  {opp.status}
                </span>
                <div className="flex items-center gap-2">
                  {opp.website && (
                    <a
                      href={opp.website}
                      target="_blank"
                      rel="noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="text-[#4169E1] hover:text-[#00FFFF] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {selectedIds.includes(opp.id) && <CheckCircle2 className="w-4 h-4 text-[#00FFFF]" />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </FundingLayout>
  );
}
