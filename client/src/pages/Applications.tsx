import { useState } from "react";
import { trpc } from "@/lib/trpc";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Rocket, Loader2, CheckCircle2, XCircle, Clock, DollarSign,
  FileText, ChevronDown, ChevronUp, Zap, BarChart3, Filter
} from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  draft: "text-[#F0F0FF]/50 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  submitted: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  pending: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  approved: "text-green-400 bg-green-400/10 border-green-400/30",
  rejected: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function Applications() {
  const [selectedOpps, setSelectedOpps] = useState<number[]>([]);
  const [batchName, setBatchName] = useState("Batch Application " + new Date().toLocaleDateString());
  const [expandedApp, setExpandedApp] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: opportunities } = trpc.funding.getOpportunities.useQuery();
  const { data: applications, refetch } = trpc.applications.getAll.useQuery();
  const { data: stats } = trpc.applications.getStats.useQuery();

  const bulkApply = trpc.applications.bulkApply.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.submitted} applications submitted!`, {
        description: `Estimated total value: $${data.estimatedTotal.toLocaleString()}`,
      });
      setSelectedOpps([]);
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateStatus = trpc.applications.updateStatus.useMutation({
    onSuccess: () => refetch(),
  });

  const eligibleOpps = (opportunities ?? []).filter(o => o.status === "discovered");
  const filteredApps = (applications ?? []).filter(a => statusFilter === "all" || a.status === statusFilter);

  const toggleOpp = (id: number) => {
    setSelectedOpps(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : prev.length < 50 ? [...prev, id] : prev
    );
  };

  return (
    <FundingLayout title="Bulk Application Engine">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total", value: stats?.total ?? 0, icon: <FileText className="w-4 h-4" />, color: "blue" },
            { label: "Submitted", value: stats?.submitted ?? 0, icon: <Rocket className="w-4 h-4" />, color: "purple" },
            { label: "Approved", value: stats?.approved ?? 0, icon: <CheckCircle2 className="w-4 h-4" />, color: "aqua" },
            { label: "Pending", value: stats?.pending ?? 0, icon: <Clock className="w-4 h-4" />, color: "gold" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className={`text-2xl font-extrabold mb-1 ${
                s.color === "blue" ? "text-[#4169E1]" :
                s.color === "purple" ? "text-[#BF00FF]" :
                s.color === "aqua" ? "text-[#00FFFF]" : "text-[#D4AF37]"
              }`}>{s.value}</div>
              <div className="text-xs text-[#F0F0FF]/60">{s.label} Applications</div>
            </div>
          ))}
        </div>

        {/* Bulk Apply Section */}
        <div className="cyber-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-[#BF00FF]/20 border border-[#BF00FF]/30 flex items-center justify-center">
              <Rocket className="w-5 h-5 text-[#BF00FF]" />
            </div>
            <div>
              <h2 className="font-bold text-[#F0F0FF]">Bulk Application Engine</h2>
              <p className="text-[#F0F0FF]/60 text-xs">Select up to 50 opportunities and submit AI-crafted applications simultaneously.</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-1.5 uppercase tracking-wider">Batch Name</label>
            <input className="cyber-input" value={batchName} onChange={e => setBatchName(e.target.value)} />
          </div>

          {eligibleOpps.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-[#4169E1]/20 rounded-lg text-[#F0F0FF]/40 text-sm">
              <Target className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No eligible opportunities. Run Funding Discovery first.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-[#F0F0FF]/60">{selectedOpps.length}/50 selected</span>
                <div className="flex gap-2">
                  <button onClick={() => setSelectedOpps(eligibleOpps.slice(0, 50).map(o => o.id))} className="text-xs text-[#00FFFF] hover:underline">Select All (max 50)</button>
                  <button onClick={() => setSelectedOpps([])} className="text-xs text-[#F0F0FF]/40 hover:text-[#F0F0FF] transition-colors">Clear</button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1 mb-4">
                {eligibleOpps.map(opp => (
                  <button
                    key={opp.id}
                    onClick={() => toggleOpp(opp.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                      selectedOpps.includes(opp.id)
                        ? "border-[#4169E1] bg-[#4169E1]/10"
                        : "border-[#4169E1]/15 bg-[#0A0A1A] hover:border-[#4169E1]/40"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      selectedOpps.includes(opp.id) ? "bg-[#4169E1] border-[#4169E1]" : "border-[#4169E1]/40"
                    }`}>
                      {selectedOpps.includes(opp.id) && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-[#F0F0FF] truncate">{opp.name}</div>
                      <div className="text-xs text-[#F0F0FF]/40">{opp.amount} · {opp.matchScore}% match</div>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => bulkApply.mutate({ opportunityIds: selectedOpps, batchName })}
                disabled={selectedOpps.length === 0 || bulkApply.isPending}
                className="btn-cyber w-full flex items-center justify-center gap-2 py-3"
              >
                {bulkApply.isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Generating & Submitting {selectedOpps.length} Applications...</>
                ) : (
                  <><Zap className="w-5 h-5" /> Submit {selectedOpps.length} Applications</>
                )}
              </button>
            </>
          )}
        </div>

        {/* Applications Table */}
        <div className="cyber-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#4169E1]" /> All Applications
            </h3>
            <div className="flex gap-2">
              {["all", "submitted", "approved", "rejected", "pending"].map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1 rounded text-xs font-semibold border transition-all ${
                    statusFilter === s
                      ? "bg-[#4169E1] border-[#4169E1] text-white"
                      : "bg-[#0D0D2B] border-[#4169E1]/20 text-[#F0F0FF]/50 hover:border-[#4169E1]/50"
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="text-center py-10 text-[#F0F0FF]/40 text-sm">
              <Rocket className="w-10 h-10 mx-auto mb-2 opacity-30" />
              No applications yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Status</th>
                    <th>Est. Value</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApps.map(app => (
                    <>
                      <tr key={app.id}>
                        <td className="font-mono text-[#4169E1]">#{app.id}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-xs border ${STATUS_STYLES[app.status ?? "draft"]}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="text-[#D4AF37] font-semibold">
                          ${parseFloat(String(app.estimatedValue ?? "0")).toLocaleString()}
                        </td>
                        <td className="text-[#F0F0FF]/50 text-xs">
                          {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : "—"}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <select
                              className="cyber-input text-xs py-1 w-28"
                              value={app.status ?? "draft"}
                              onChange={e => updateStatus.mutate({ id: app.id, status: e.target.value as "draft" | "submitted" | "pending" | "approved" | "rejected" })}
                            >
                              {["draft", "submitted", "pending", "approved", "rejected"].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => setExpandedApp(expandedApp === app.id ? null : app.id)}
                              className="text-[#F0F0FF]/40 hover:text-[#00FFFF] transition-colors"
                            >
                              {expandedApp === app.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedApp === app.id && (
                        <tr key={`${app.id}-expanded`}>
                          <td colSpan={5} className="bg-[#0A0A1A] p-4">
                            <div className="space-y-3">
                              {app.coverLetter && (
                                <div>
                                  <div className="text-xs font-bold text-[#00FFFF] mb-1 uppercase tracking-wider">Cover Letter</div>
                                  <p className="text-xs text-[#F0F0FF]/70 whitespace-pre-wrap leading-relaxed">{app.coverLetter}</p>
                                </div>
                              )}
                              {app.applicationContent && (
                                <div>
                                  <div className="text-xs font-bold text-[#00FFFF] mb-1 uppercase tracking-wider">Application Content</div>
                                  <p className="text-xs text-[#F0F0FF]/70 whitespace-pre-wrap leading-relaxed line-clamp-6">{app.applicationContent}</p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </FundingLayout>
  );
}

// Fix missing import
function Target(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
    </svg>
  );
}
