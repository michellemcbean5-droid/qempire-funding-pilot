import { useState } from "react";
import { trpc } from "@/lib/trpc";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Send, Loader2, Mail, CheckCircle2, Eye, MessageSquare,
  XCircle, Zap, Filter, ChevronDown, ChevronUp
} from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  queued: "text-[#F0F0FF]/50 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  sent: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  opened: "text-[#00FFFF] bg-[#00FFFF]/10 border-[#00FFFF]/30",
  replied: "text-green-400 bg-green-400/10 border-green-400/30",
  bounced: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  failed: "text-red-400 bg-red-400/10 border-red-400/30",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  queued: <Mail className="w-3.5 h-3.5" />,
  sent: <Send className="w-3.5 h-3.5" />,
  opened: <Eye className="w-3.5 h-3.5" />,
  replied: <MessageSquare className="w-3.5 h-3.5" />,
  bounced: <XCircle className="w-3.5 h-3.5" />,
  failed: <XCircle className="w-3.5 h-3.5" />,
};

export default function Outreach() {
  const [selectedOpps, setSelectedOpps] = useState<number[]>([]);
  const [followUpStep, setFollowUpStep] = useState(1);
  const [expandedEmail, setExpandedEmail] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [attestations, setAttestations] = useState<Record<number, string>>({});
  const [evidenceUrls, setEvidenceUrls] = useState<Record<number, string>>({});
  const [exceptionReasons, setExceptionReasons] = useState<Record<number, string>>({});

  const { data: opportunities } = trpc.funding.getOpportunities.useQuery();
  const { data: emails, refetch } = trpc.outreach.getEmails.useQuery();
  const { data: stats } = trpc.outreach.getStats.useQuery();

  const generateAndSend = trpc.outreach.generateAndSend.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.queued} personalized emails queued for your review.`);
      setSelectedOpps([]);
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const authorizeDraft = trpc.outreach.authorizeDraft.useMutation({
    onSuccess: () => { refetch(); toast.success("Outreach draft authorized for the next supported delivery workflow."); },
    onError: (error) => toast.error(error.message),
  });

  const recordDeliveryEvidence = trpc.outreach.recordDeliveryEvidence.useMutation({
    onSuccess: () => { refetch(); toast.success("Provider delivery evidence recorded."); },
    onError: (error) => toast.error(error.message),
  });

  const recordException = trpc.outreach.recordException.useMutation({
    onSuccess: () => { refetch(); toast.success("Outreach exception recorded for follow-up."); },
    onError: (error) => toast.error(error.message),
  });

  const appliedOpps = (opportunities ?? []).filter(o => ["applied", "pending", "discovered"].includes(o.status ?? ""));
  const filteredEmails = (emails ?? []).filter(e => statusFilter === "all" || e.status === statusFilter);

  const toggleOpp = (id: number) => {
    setSelectedOpps(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : prev.length < 50 ? [...prev, id] : prev
    );
  };

  return (
    <FundingLayout title="Email Outreach">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Emails", value: stats?.total ?? 0, color: "blue" },
            { label: "Sent", value: stats?.sent ?? 0, color: "purple" },
            { label: "Opened", value: stats?.opened ?? 0, color: "aqua" },
            { label: "Replied", value: stats?.replied ?? 0, color: "gold" },
          ].map((s, i) => (
            <div key={i} className="stat-card text-center">
              <div className={`text-2xl font-extrabold mb-1 ${
                s.color === "blue" ? "text-[#4169E1]" :
                s.color === "purple" ? "text-[#BF00FF]" :
                s.color === "aqua" ? "text-[#00FFFF]" : "text-[#D4AF37]"
              }`}>{s.value}</div>
              <div className="text-xs text-[#F0F0FF]/60">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Generate & Review Panel */}
        <div className="cyber-card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#00FFFF]/20 border border-[#00FFFF]/30 flex items-center justify-center">
              <Send className="w-5 h-5 text-[#00FFFF]" />
            </div>
            <div>
              <h2 className="font-bold text-[#F0F0FF]">AI Outreach Generator</h2>
              <p className="text-[#F0F0FF]/60 text-xs">Select funders and let AI craft personalized emails for review before any external delivery.</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-[#F0F0FF]/60 mb-2 uppercase tracking-wider">Follow-Up Step</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map(step => (
                <button
                  key={step}
                  onClick={() => setFollowUpStep(step)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${
                    followUpStep === step
                      ? "bg-[#4169E1] border-[#4169E1] text-white"
                      : "bg-[#0D0D2B] border-[#4169E1]/20 text-[#F0F0FF]/60 hover:border-[#4169E1]/50"
                  }`}
                >
                  {step === 1 ? "Initial" : `Follow-Up ${step - 1}`}
                </button>
              ))}
            </div>
          </div>

          {appliedOpps.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-[#4169E1]/20 rounded-lg text-[#F0F0FF]/40 text-sm">
              <Send className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No opportunities available. Discover and apply to funding first.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-semibold text-[#F0F0FF]/60 uppercase tracking-wider">Select Funders ({selectedOpps.length}/50)</label>
                <div className="flex gap-2">
                  <button onClick={() => setSelectedOpps(appliedOpps.slice(0, 50).map(o => o.id))} className="text-xs text-[#00FFFF] hover:underline">Select All</button>
                  <button onClick={() => setSelectedOpps([])} className="text-xs text-[#F0F0FF]/40 hover:text-[#F0F0FF]">Clear</button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1 mb-4">
                {appliedOpps.map(opp => (
                  <button
                    key={opp.id}
                    onClick={() => toggleOpp(opp.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                      selectedOpps.includes(opp.id)
                        ? "border-[#00FFFF] bg-[#00FFFF]/10"
                        : "border-[#4169E1]/15 bg-[#0A0A1A] hover:border-[#4169E1]/40"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      selectedOpps.includes(opp.id) ? "bg-[#00FFFF] border-[#00FFFF]" : "border-[#4169E1]/40"
                    }`}>
                      {selectedOpps.includes(opp.id) && <CheckCircle2 className="w-3 h-3 text-[#0A0A1A]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-[#F0F0FF] truncate">{opp.name}</div>
                      <div className="text-xs text-[#F0F0FF]/40">{opp.organization} · {opp.type}</div>
                    </div>
                    {opp.contactEmail && <Mail className="w-3.5 h-3.5 text-[#4169E1]/60 flex-shrink-0" />}
                  </button>
                ))}
              </div>

              <button
                onClick={() => generateAndSend.mutate({ opportunityIds: selectedOpps, followUpStep })}
                disabled={selectedOpps.length === 0 || generateAndSend.isPending}
                className="btn-cyber w-full flex items-center justify-center gap-2 py-3"
              >
                {generateAndSend.isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Generating {selectedOpps.length} Outreach Drafts...</>
                ) : (
                  <><Zap className="w-5 h-5" /> Generate {selectedOpps.length} Drafts for Review</>
                )}
              </button>
            </>
          )}
        </div>

        {/* Email Log Table */}
        <div className="cyber-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#F0F0FF] flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#00FFFF]" /> Email Log
            </h3>
            <div className="flex gap-2 flex-wrap">
              {["all", "sent", "opened", "replied", "bounced"].map(s => (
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

          {filteredEmails.length === 0 ? (
            <div className="text-center py-10 text-[#F0F0FF]/40 text-sm">
              <Mail className="w-10 h-10 mx-auto mb-2 opacity-30" />
              No emails sent yet.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEmails.map(email => (
                <div key={email.id} className="border border-[#4169E1]/15 rounded-lg overflow-hidden">
                  <div
                    className="flex items-center gap-3 p-3 cursor-pointer hover:bg-[#4169E1]/5 transition-colors"
                    onClick={() => setExpandedEmail(expandedEmail === email.id ? null : email.id)}
                  >
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-xs border ${STATUS_STYLES[email.status ?? "queued"]}`}>
                      {STATUS_ICONS[email.status ?? "queued"]}
                      {email.status}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#F0F0FF] truncate">{email.subject}</div>
                      <div className="text-xs text-[#F0F0FF]/40">
                        To: {email.recipientName || email.recipientEmail || "Unknown"} · Step {email.followUpStep}
                        {email.sentAt ? ` · ${new Date(email.sentAt).toLocaleDateString()}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] px-2 py-1 rounded border ${email.authorizationStatus === "authorized" ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10"}`}>
                        {email.authorizationStatus === "authorized" ? "authorized" : "review required"}
                      </span>
                      {expandedEmail === email.id ? <ChevronUp className="w-4 h-4 text-[#F0F0FF]/40" /> : <ChevronDown className="w-4 h-4 text-[#F0F0FF]/40" />}
                    </div>
                  </div>
                  {expandedEmail === email.id && (
                    <div className="bg-[#0A0A1A] p-4 border-t border-[#4169E1]/10">
                      <div className="text-xs font-bold text-[#00FFFF] mb-2 uppercase tracking-wider">Email Body</div>
                      <p className="text-xs text-[#F0F0FF]/70 whitespace-pre-wrap leading-relaxed">{email.body}</p>
                      <div className="rounded-lg border border-[#4169E1]/15 p-3 bg-[#0D0D2B]/60 mt-4">
                        <div className="text-xs font-bold text-[#D4AF37] mb-1 uppercase tracking-wider">Client Authorization & Delivery Evidence</div>
                        {email.authorizationStatus !== "authorized" ? (
                          <>
                            <p className="text-xs text-[#F0F0FF]/50 mb-2">Confirm that this outreach message is accurate and authorize the next supported delivery workflow.</p>
                            <textarea
                              value={attestations[email.id] ?? ""}
                              onChange={event => setAttestations(current => ({ ...current, [email.id]: event.target.value }))}
                              placeholder="I confirm this outreach message is accurate and authorize the next supported workflow."
                              className="cyber-input text-xs min-h-[72px] resize-none mb-2"
                            />
                            <button
                              disabled={(attestations[email.id] ?? "").trim().length < 25 || authorizeDraft.isPending}
                              onClick={() => authorizeDraft.mutate({ id: email.id, attestation: attestations[email.id] ?? "" })}
                              className="px-3 py-1.5 rounded border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              Authorize Outreach
                            </button>
                          </>
                        ) : (
                          <>
                            <p className="text-xs text-[#F0F0FF]/50 mb-2">Record the external provider confirmation URL after delivery. FundingPilot will not mark this outreach item sent without it.</p>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="url"
                                value={evidenceUrls[email.id] ?? ""}
                                onChange={event => setEvidenceUrls(current => ({ ...current, [email.id]: event.target.value }))}
                                placeholder="https://provider.example/confirmation"
                                className="cyber-input text-xs flex-1"
                              />
                              <button
                                disabled={!(evidenceUrls[email.id] ?? "").startsWith("https://") || recordDeliveryEvidence.isPending}
                                onClick={() => recordDeliveryEvidence.mutate({ id: email.id, evidenceUrl: evidenceUrls[email.id] ?? "" })}
                                className="px-3 py-1.5 rounded border border-[#00FFFF]/40 text-[#00FFFF] text-xs font-semibold hover:bg-[#00FFFF]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Record Evidence
                              </button>
                            </div>
                          </>
                        )}
                        {email.deliveryEvidenceUrl && <a href={email.deliveryEvidenceUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-[#00FFFF] hover:underline mt-2">Open recorded provider confirmation</a>}
                      </div>
                      <div className="rounded-lg border border-red-400/20 p-3 bg-red-400/5 mt-3">
                        <div className="text-xs font-bold text-red-300 mb-1 uppercase tracking-wider">Report a Delivery Exception</div>
                        <p className="text-xs text-[#F0F0FF]/50 mb-2">Use this for a bounced message or a failed delivery workflow. The reason stays visible in your activity timeline for recovery.</p>
                        <textarea
                          value={exceptionReasons[email.id] ?? ""}
                          onChange={event => setExceptionReasons(current => ({ ...current, [email.id]: event.target.value }))}
                          placeholder="Describe the bounce or delivery failure and the next follow-up needed."
                          className="cyber-input text-xs min-h-[64px] resize-none mb-2"
                        />
                        <div className="flex gap-2">
                          <button
                            disabled={(exceptionReasons[email.id] ?? "").trim().length < 10 || recordException.isPending}
                            onClick={() => recordException.mutate({ id: email.id, status: "bounced", exceptionReason: exceptionReasons[email.id] ?? "" })}
                            className="px-3 py-1.5 rounded border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/10 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Mark Bounced
                          </button>
                          <button
                            disabled={(exceptionReasons[email.id] ?? "").trim().length < 10 || recordException.isPending}
                            onClick={() => recordException.mutate({ id: email.id, status: "failed", exceptionReason: exceptionReasons[email.id] ?? "" })}
                            className="px-3 py-1.5 rounded border border-red-400/40 text-red-300 text-xs font-semibold hover:bg-red-400/10 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Mark Failed
                          </button>
                        </div>
                        {email.exceptionReason && <p className="text-xs text-red-200/80 mt-2">Current exception: {email.exceptionReason}</p>}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </FundingLayout>
  );
}
