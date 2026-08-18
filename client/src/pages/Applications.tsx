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
  blocked: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  failed: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function Applications() {
  const [selectedOpps, setSelectedOpps] = useState<number[]>([]);
  const [batchName, setBatchName] = useState("Batch Application " + new Date().toLocaleDateString());
  const [expandedApp, setExpandedApp] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [attestations, setAttestations] = useState<Record<number, string>>({});
  const [evidenceUrls, setEvidenceUrls] = useState<Record<number, string>>({});
  const [batchAttestation, setBatchAttestation] = useState("");
  const [exceptionReasons, setExceptionReasons] = useState<Record<number, string>>({});

  const { data: opportunities } = trpc.funding.getOpportunities.useQuery();
  const { data: applications, refetch } = trpc.applications.getAll.useQuery();
  const { data: stats } = trpc.applications.getStats.useQuery();

  const bulkApply = trpc.applications.bulkApply.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.drafted} application drafts are ready for review.`, {
        description: `Estimated potential value: $${data.estimatedTotal.toLocaleString()}. No external application was submitted.`,
      });
      setSelectedOpps([]);
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const authorizeDrafts = trpc.automation.authorizeDrafts.useMutation({
    onSuccess: () => { refetch(); toast.success("Application draft authorized for the next supported workflow."); },
    onError: (error) => toast.error(error.message),
  });

  const recordDeliveryEvidence = trpc.applications.recordDeliveryEvidence.useMutation({
    onSuccess: () => { refetch(); toast.success("Provider delivery evidence recorded."); },
    onError: (error) => toast.error(error.message),
  });

  const recordException = trpc.applications.recordException.useMutation({
    onSuccess: () => { refetch(); toast.success("Application exception recorded for follow-up."); },
    onError: (error) => toast.error(error.message),
  });

  const eligibleOpps = (opportunities ?? []).filter(o => o.status === "discovered");
  const filteredApps = (applications ?? []).filter(a => statusFilter === "all" || a.status === statusFilter);
  const pendingReviewIds = (applications ?? []).filter(app => app.authorizationStatus === "awaiting_client_review").map(app => app.id);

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
              <p className="text-[#F0F0FF]/60 text-xs">Select up to 50 opportunities to generate tailored application drafts for client review and authorization.</p>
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
                  <><Loader2 className="w-5 h-5 animate-spin" /> Generating {selectedOpps.length} Drafts...</>
                ) : (
                  <><Zap className="w-5 h-5" /> Generate {selectedOpps.length} Drafts for Review</>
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
              {["all", "submitted", "approved", "rejected", "pending", "blocked", "failed"].map(s => (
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

          {pendingReviewIds.length > 1 && (
            <div className="mb-4 rounded-lg border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-4">
              <div className="text-sm font-semibold text-[#D4AF37]">Batch Authorization Available</div>
              <p className="text-xs text-[#F0F0FF]/55 mt-1">You have {pendingReviewIds.length} generated drafts awaiting review. Confirm the material facts are accurate before authorizing their next supported workflow step.</p>
              <textarea
                value={batchAttestation}
                onChange={event => setBatchAttestation(event.target.value)}
                placeholder="I confirm the material business information across these reviewed drafts is accurate and authorize the next supported workflow."
                className="cyber-input text-xs min-h-[72px] resize-none mt-3"
              />
              <button
                disabled={batchAttestation.trim().length < 25 || authorizeDrafts.isPending}
                onClick={() => authorizeDrafts.mutate({ applicationIds: pendingReviewIds, attestation: batchAttestation })}
                className="mt-2 px-3 py-1.5 rounded border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Authorize {pendingReviewIds.length} Reviewed Drafts
              </button>
            </div>
          )}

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
                            <span className={`text-[11px] px-2 py-1 rounded border ${app.authorizationStatus === "authorized" ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10"}`}>
                              {app.authorizationStatus === "authorized" ? "authorized" : "review required"}
                            </span>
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
                              <div className="rounded-lg border border-[#4169E1]/15 p-3 bg-[#0D0D2B]/60">
                                <div className="text-xs font-bold text-[#D4AF37] mb-1 uppercase tracking-wider">Client Authorization & Delivery Evidence</div>
                                {app.authorizationStatus !== "authorized" ? (
                                  <>
                                    <p className="text-xs text-[#F0F0FF]/50 mb-2">Confirm that the business facts in this draft are accurate and authorize the next supported external workflow.</p>
                                    <textarea
                                      value={attestations[app.id] ?? ""}
                                      onChange={event => setAttestations(current => ({ ...current, [app.id]: event.target.value }))}
                                      placeholder="I confirm this application contains accurate business information and authorize the next supported workflow."
                                      className="cyber-input text-xs min-h-[72px] resize-none mb-2"
                                    />
                                    <button
                                      disabled={(attestations[app.id] ?? "").trim().length < 25 || authorizeDrafts.isPending}
                                      onClick={() => authorizeDrafts.mutate({ applicationIds: [app.id], attestation: attestations[app.id] ?? "" })}
                                      className="px-3 py-1.5 rounded border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      Authorize Draft
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <p className="text-xs text-[#F0F0FF]/50 mb-2">Record the external provider confirmation URL after delivery. FundingPilot will not mark this draft submitted without it.</p>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <input
                                        type="url"
                                        value={evidenceUrls[app.id] ?? ""}
                                        onChange={event => setEvidenceUrls(current => ({ ...current, [app.id]: event.target.value }))}
                                        placeholder="https://provider.example/confirmation"
                                        className="cyber-input text-xs flex-1"
                                      />
                                      <button
                                        disabled={!(evidenceUrls[app.id] ?? "").startsWith("https://") || recordDeliveryEvidence.isPending}
                                        onClick={() => recordDeliveryEvidence.mutate({ id: app.id, evidenceUrl: evidenceUrls[app.id] ?? "" })}
                                        className="px-3 py-1.5 rounded border border-[#00FFFF]/40 text-[#00FFFF] text-xs font-semibold hover:bg-[#00FFFF]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                                      >
                                        Record Evidence
                                      </button>
                                    </div>
                                  </>
                                )}
                                {app.deliveryEvidenceUrl && <a href={app.deliveryEvidenceUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-[#00FFFF] hover:underline mt-2">Open recorded provider confirmation</a>}
                              </div>
                              <div className="rounded-lg border border-red-400/20 p-3 bg-red-400/5">
                                <div className="text-xs font-bold text-red-300 mb-1 uppercase tracking-wider">Report a Workflow Exception</div>
                                <p className="text-xs text-[#F0F0FF]/50 mb-2">Use this when a provider portal blocks the process or a supported delivery workflow fails. The reason appears in your activity timeline for follow-up.</p>
                                <textarea
                                  value={exceptionReasons[app.id] ?? ""}
                                  onChange={event => setExceptionReasons(current => ({ ...current, [app.id]: event.target.value }))}
                                  placeholder="Describe the blocker or failure and the next follow-up needed."
                                  className="cyber-input text-xs min-h-[64px] resize-none mb-2"
                                />
                                <div className="flex gap-2">
                                  <button
                                    disabled={(exceptionReasons[app.id] ?? "").trim().length < 10 || recordException.isPending}
                                    onClick={() => recordException.mutate({ id: app.id, status: "blocked", exceptionReason: exceptionReasons[app.id] ?? "" })}
                                    className="px-3 py-1.5 rounded border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    Mark Blocked
                                  </button>
                                  <button
                                    disabled={(exceptionReasons[app.id] ?? "").trim().length < 10 || recordException.isPending}
                                    onClick={() => recordException.mutate({ id: app.id, status: "failed", exceptionReason: exceptionReasons[app.id] ?? "" })}
                                    className="px-3 py-1.5 rounded border border-red-400/40 text-red-300 text-xs font-semibold hover:bg-red-400/10 disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    Mark Failed
                                  </button>
                                </div>
                                {app.exceptionReason && <p className="text-xs text-red-200/80 mt-2">Current exception: {app.exceptionReason}</p>}
                              </div>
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
