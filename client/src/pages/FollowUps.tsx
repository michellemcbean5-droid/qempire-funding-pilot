import { trpc } from "@/lib/trpc";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Calendar, Mail, Clock, CheckCircle2, AlertCircle,
  MessageSquare, Send, RefreshCw, Zap
} from "lucide-react";

export default function FollowUps() {
  const { data: emails, refetch } = trpc.outreach.getEmails.useQuery();
  const { data: stats } = trpc.outreach.getStats.useQuery();

  const updateStatus = trpc.outreach.updateStatus.useMutation({
    onSuccess: () => { refetch(); toast.success("Status updated."); },
  });

  // Group emails by follow-up step
  const emailsByStep = (emails ?? []).reduce<Record<number, typeof emails>>((acc, email) => {
    const step = email?.followUpStep ?? 1;
    if (!acc[step]) acc[step] = [];
    acc[step]!.push(email!);
    return acc;
  }, {});

  // Emails due for follow-up (sent but no reply, next follow-up date passed)
  const now = new Date();
  const dueForFollowUp = (emails ?? []).filter(e =>
    e.status === "sent" &&
    e.nextFollowUpAt &&
    new Date(e.nextFollowUpAt) <= now
  );

  const pendingReply = (emails ?? []).filter(e => e.status === "sent" || e.status === "opened");
  const replied = (emails ?? []).filter(e => e.status === "replied");

  const stepLabels: Record<number, string> = {
    1: "Initial Outreach",
    2: "First Follow-Up (Day 3)",
    3: "Second Follow-Up (Day 7)",
    4: "Final Follow-Up (Day 14)",
  };

  return (
    <FundingLayout title="Follow-Up Scheduler">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="cyber-card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/30 flex items-center justify-center flex-shrink-0">
            <Calendar className="w-6 h-6 text-[#D4AF37]" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-[#F0F0FF] mb-0.5">Automated Follow-Up Scheduler</h2>
            <p className="text-[#F0F0FF]/60 text-sm">Track and manage follow-up sequences for every funder. AI sends timed follow-ups automatically.</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-[#D4AF37]">{dueForFollowUp.length}</div>
            <div className="text-xs text-[#F0F0FF]/50">Due Now</div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Outreach", value: stats?.total ?? 0, icon: <Mail className="w-4 h-4" />, color: "text-[#4169E1]" },
            { label: "Awaiting Reply", value: pendingReply.length, icon: <Clock className="w-4 h-4" />, color: "text-[#D4AF37]" },
            { label: "Replied", value: replied.length, icon: <MessageSquare className="w-4 h-4" />, color: "text-green-400" },
            { label: "Due for Follow-Up", value: dueForFollowUp.length, icon: <AlertCircle className="w-4 h-4" />, color: "text-[#BF00FF]" },
          ].map((s, i) => (
            <div key={i} className="stat-card flex items-center gap-3">
              <span className={s.color}>{s.icon}</span>
              <div>
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-[#F0F0FF]/50">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Due for Follow-Up Alert */}
        {dueForFollowUp.length > 0 && (
          <div className="cyber-card-purple p-5">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="w-5 h-5 text-[#BF00FF]" />
              <h3 className="font-bold text-[#F0F0FF]">{dueForFollowUp.length} Follow-Ups Due Now</h3>
            </div>
            <div className="space-y-2 mb-4">
              {dueForFollowUp.slice(0, 5).map(email => (
                <div key={email.id} className="flex items-center gap-3 p-2 rounded-lg bg-[#0A0A1A] border border-[#BF00FF]/15">
                  <Mail className="w-4 h-4 text-[#BF00FF] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-[#F0F0FF] truncate">{email.subject}</div>
                    <div className="text-xs text-[#F0F0FF]/40">
                      {email.recipientName || email.recipientEmail} · Step {email.followUpStep}
                    </div>
                  </div>
                  <span className="text-xs text-[#BF00FF]">Due {email.nextFollowUpAt ? new Date(email.nextFollowUpAt).toLocaleDateString() : ""}</span>
                </div>
              ))}
            </div>
            <a href="/outreach" className="btn-cyber text-sm flex items-center gap-2 w-fit">
              <Zap className="w-4 h-4" /> Send Follow-Up Emails
            </a>
          </div>
        )}

        {/* Follow-Up Sequence Visualization */}
        <div className="cyber-card p-6">
          <h3 className="font-bold text-[#F0F0FF] mb-5 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#4169E1]" /> Follow-Up Sequence Progress
          </h3>

          {Object.keys(emailsByStep).length === 0 ? (
            <div className="text-center py-10 text-[#F0F0FF]/40 text-sm">
              <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
              No outreach emails sent yet. Generate emails in the Outreach section.
            </div>
          ) : (
            <div className="space-y-6">
              {[1, 2, 3, 4].map(step => {
                const stepEmails = emailsByStep[step] ?? [];
                if (stepEmails.length === 0) return null;
                const sentCount = stepEmails.filter(e => ["sent", "opened", "replied"].includes(e.status ?? "")).length;
                const repliedCount = stepEmails.filter(e => e.status === "replied").length;
                const openedCount = stepEmails.filter(e => e.status === "opened" || e.status === "replied").length;

                return (
                  <div key={step}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-[#4169E1] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {step}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-[#F0F0FF] text-sm">{stepLabels[step] ?? `Step ${step}`}</div>
                        <div className="text-xs text-[#F0F0FF]/50">{stepEmails.length} emails · {sentCount} sent · {openedCount} opened · {repliedCount} replied</div>
                      </div>
                      <div className="text-sm font-bold text-[#00FFFF]">
                        {stepEmails.length > 0 ? Math.round((repliedCount / stepEmails.length) * 100) : 0}% reply rate
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="h-2 bg-[#0A0A1A] rounded-full overflow-hidden mb-3">
                      <div
                        className="h-full gradient-ocean-royale rounded-full transition-all"
                        style={{ width: `${stepEmails.length > 0 ? (sentCount / stepEmails.length) * 100 : 0}%` }}
                      />
                    </div>

                    {/* Email list for this step */}
                    <div className="grid md:grid-cols-2 gap-2">
                      {stepEmails.slice(0, 6).map(email => (
                        <div key={email.id} className="flex items-center gap-2 p-2 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            email.status === "replied" ? "bg-green-400" :
                            email.status === "opened" ? "bg-[#00FFFF]" :
                            email.status === "sent" ? "bg-[#4169E1]" :
                            email.status === "bounced" ? "bg-[#D4AF37]" :
                            "bg-[#F0F0FF]/20"
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-[#F0F0FF]/70 truncate">{email.recipientName || email.recipientEmail || "Unknown"}</div>
                          </div>
                          <select
                            className="cyber-input text-xs py-0.5 w-24"
                            value={email.status ?? "queued"}
                            onChange={e => updateStatus.mutate({ id: email.id, status: e.target.value as "queued" | "sent" | "opened" | "replied" | "bounced" | "failed" })}
                          >
                            {["queued", "sent", "opened", "replied", "bounced", "failed"].map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Replied Funders */}
        {replied.length > 0 && (
          <div className="cyber-card p-6">
            <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" /> Funders Who Replied
            </h3>
            <div className="space-y-2">
              {replied.map(email => (
                <div key={email.id} className="flex items-center gap-3 p-3 rounded-lg bg-green-400/5 border border-green-400/20">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[#F0F0FF]">{email.recipientName || email.recipientEmail}</div>
                    <div className="text-xs text-[#F0F0FF]/50">{email.subject}</div>
                  </div>
                  <div className="text-xs text-green-400">
                    {email.repliedAt ? new Date(email.repliedAt).toLocaleDateString() : "Replied"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </FundingLayout>
  );
}
