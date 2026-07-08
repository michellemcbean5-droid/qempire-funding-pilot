import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";
import {
  Shield, Users, Rocket, Mail, Crown, Building2,
  ChevronDown, ChevronUp, ExternalLink, CheckCircle2,
  XCircle, Clock, DollarSign, BarChart3, Eye, Target,
  TrendingUp, Star, Calendar, Zap, ArrowRight
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  submitted: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  approved: "text-green-400 bg-green-400/10 border-green-400/30",
  rejected: "text-red-400 bg-red-400/10 border-red-400/30",
  pending: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  draft: "text-[#F0F0FF]/40 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  discovered: "text-[#F0F0FF]/50 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  applied: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
};

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "clients" | "applications" | "opportunities" | "emails">("overview");
  const [expandedClient, setExpandedClient] = useState<number | null>(null);
  const [expandedApp, setExpandedApp] = useState<number | null>(null);

  const { data: overview } = trpc.admin.getOverview.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: allUsers } = trpc.admin.getAllUsers.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: allProfiles } = trpc.admin.getAllProfiles.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: allOpps } = trpc.admin.getAllOpportunities.useQuery(undefined, { enabled: user?.role === "admin" });

  const updateAppStatus = trpc.admin.updateApplicationStatus.useMutation({
    onSuccess: () => toast.success("Application status updated."),
    onError: (e) => toast.error(e.message),
  });

  const updateUserRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => toast.success("User role updated."),
    onError: (e) => toast.error(e.message),
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A1A] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#4169E1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0A1A] flex items-center justify-center">
        <div className="cyber-card p-10 text-center max-w-md">
          <Shield className="w-12 h-12 mx-auto mb-4 text-[#4169E1]" />
          <h2 className="text-xl font-bold mb-3 text-[#F0F0FF]">Authentication Required</h2>
          <button onClick={() => startLogin()} className="btn-cyber w-full py-3">Sign In</button>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0A0A1A] flex items-center justify-center">
        <div className="cyber-card p-10 text-center max-w-md">
          <XCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
          <h2 className="text-xl font-bold mb-3 text-[#F0F0FF]">Access Denied</h2>
          <p className="text-[#F0F0FF]/60 text-sm mb-6">This panel is restricted to Q-Empire administrators only.</p>
          <a href="/dashboard" className="btn-cyber w-full py-3 block text-center">Return to Dashboard</a>
        </div>
      </div>
    );
  }

  const totalApprovedValue = (overview?.applications ?? [])
    .filter(a => a.status === "approved")
    .reduce((sum, a) => sum + parseFloat(String(a.estimatedValue ?? "0")), 0);

  const activeClients = (overview?.users ?? []).filter(u => u.role === "user");
  const onboardedProfiles = (overview?.profiles ?? []).filter(p => p.isOnboarded);

  const tabs = [
    { id: "overview", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "clients", label: `Clients (${activeClients.length})`, icon: <Users className="w-4 h-4" /> },
    { id: "applications", label: `Applications (${overview?.applications.length ?? 0})`, icon: <Rocket className="w-4 h-4" /> },
    { id: "opportunities", label: "Opportunities", icon: <Target className="w-4 h-4" /> },
    { id: "emails", label: `Emails (${overview?.emails.length ?? 0})`, icon: <Mail className="w-4 h-4" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0A0A1A] text-[#F0F0FF]">
      {/* Admin Header */}
      <header className="border-b border-[#D4AF37]/30 bg-[#0D0D2B] px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center glow-gold">
              <Crown className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-[#F0F0FF] flex items-center gap-2">
                <span className="gradient-text-gold">Q-Empire FundingPilot</span>
                <span className="text-[#F0F0FF]/50">·</span>
                <span className="text-[#F0F0FF]">Admin CRM</span>
              </h1>
              <p className="text-xs text-[#F0F0FF]/50">Signed in as {user?.name} · Administrator</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl animate-float">🧜🏾‍♀️</span>
            <a href="/dashboard" className="text-sm text-[#F0F0FF]/60 hover:text-[#00FFFF] transition-colors flex items-center gap-1">
              <Eye className="w-4 h-4" /> Client View
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* KPI Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Clients", value: activeClients.length, icon: <Users className="w-5 h-5" />, color: "blue", sub: `${onboardedProfiles.length} onboarded` },
            { label: "Active Businesses", value: onboardedProfiles.length, icon: <Building2 className="w-5 h-5" />, color: "purple", sub: "profiles complete" },
            { label: "Applications", value: overview?.applications.length ?? 0, icon: <Rocket className="w-5 h-5" />, color: "aqua", sub: `${(overview?.applications ?? []).filter(a => a.status === "approved").length} approved` },
            { label: "Approved Value", value: `$${totalApprovedValue.toLocaleString()}`, icon: <DollarSign className="w-5 h-5" />, color: "gold", sub: "across all clients" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                s.color === "blue" ? "bg-[#4169E1]/20 text-[#4169E1] border border-[#4169E1]/30" :
                s.color === "purple" ? "bg-[#BF00FF]/20 text-[#BF00FF] border border-[#BF00FF]/30" :
                s.color === "aqua" ? "bg-[#00FFFF]/20 text-[#00FFFF] border border-[#00FFFF]/30" :
                "bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30"
              }`}>{s.icon}</div>
              <div className="text-2xl font-extrabold text-[#F0F0FF] mb-0.5">{s.value}</div>
              <div className="text-xs text-[#F0F0FF]/60">{s.label}</div>
              <div className="text-xs text-[#F0F0FF]/40 mt-0.5">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[#4169E1]/20 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-[#D4AF37] text-[#D4AF37]"
                  : "border-transparent text-[#F0F0FF]/50 hover:text-[#F0F0FF]"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ─────────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="grid lg:grid-cols-2 gap-6 animate-fade-in-up">
            {/* Recent Clients */}
            <div className="cyber-card p-5">
              <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#4169E1]" /> Recent Clients
              </h3>
              <div className="space-y-2">
                {activeClients.slice(0, 8).map(u => {
                  const profile = (overview?.profiles ?? []).find(p => p.userId === u.id);
                  return (
                    <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {u.name?.[0]?.toUpperCase() ?? "C"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#F0F0FF] truncate">{u.name ?? "Unknown"}</div>
                        <div className="text-xs text-[#F0F0FF]/40 truncate">{profile?.companyName ?? u.email ?? "No profile yet"}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {profile?.isOnboarded ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#D4AF37]" />
                        )}
                        <a href={`mailto:${u.email}`} className="text-[#4169E1] hover:text-[#00FFFF] transition-colors">
                          <Mail className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
                {activeClients.length === 0 && (
                  <div className="text-center py-6 text-[#F0F0FF]/40 text-sm">No clients yet. Share your platform link!</div>
                )}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="cyber-card p-5">
              <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[#BF00FF]" /> Recent Applications
              </h3>
              <div className="space-y-2">
                {(overview?.applications ?? []).slice(0, 8).map(app => {
                  const clientUser = (overview?.users ?? []).find(u => u.id === app.userId);
                  return (
                    <div key={app.id} className="flex items-center gap-3 p-2 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        app.status === "approved" ? "bg-green-400" :
                        app.status === "rejected" ? "bg-red-400" :
                        app.status === "submitted" ? "bg-[#4169E1]" : "bg-[#D4AF37]"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-[#F0F0FF]/70">{clientUser?.name ?? `User #${app.userId}`}</div>
                        <div className="text-xs text-[#F0F0FF]/40">Est. ${parseFloat(String(app.estimatedValue ?? "0")).toLocaleString()}</div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[app.status ?? "pending"]}`}>
                        {app.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Owner Quick Contact */}
            <div className="cyber-card p-5 border-[#D4AF37]/30 lg:col-span-2">
              <div className="flex items-center gap-3 mb-3">
                <Crown className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-bold text-[#D4AF37]">Q-Empire Owner Contact</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="mailto:michellemcbean5@gmail.com" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4169E1]/15 border border-[#4169E1]/30 text-[#4169E1] hover:bg-[#4169E1]/25 transition-colors text-sm font-medium">
                  <Mail className="w-4 h-4" /> michellemcbean5@gmail.com
                </a>
                <a href="mailto:support@qempireai.com" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00FFFF]/10 border border-[#00FFFF]/30 text-[#00FFFF] hover:bg-[#00FFFF]/20 transition-colors text-sm font-medium">
                  <Mail className="w-4 h-4" /> support@qempireai.com
                </a>
                <a href="tel:9284900209" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/25 transition-colors text-sm font-medium">
                  📞 (928) 490-0209
                </a>
                <a href="https://qempireai.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#BF00FF]/15 border border-[#BF00FF]/30 text-[#BF00FF] hover:bg-[#BF00FF]/25 transition-colors text-sm font-medium">
                  <ExternalLink className="w-4 h-4" /> qempireai.com
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ── Clients Tab ──────────────────────────────────────────────────── */}
        {activeTab === "clients" && (
          <div className="space-y-3 animate-fade-in-up">
            {activeClients.length === 0 ? (
              <div className="cyber-card p-10 text-center text-[#F0F0FF]/40">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No clients yet. Share your FundingPilot link to start onboarding clients.</p>
              </div>
            ) : (
              activeClients.map(client => {
                const profile = (overview?.profiles ?? []).find(p => p.userId === client.id);
                const clientApps = (overview?.applications ?? []).filter(a => a.userId === client.id);
                const clientEmails = (overview?.emails ?? []).filter(e => e.userId === client.id);
                const approvedValue = clientApps.filter(a => a.status === "approved").reduce((s, a) => s + parseFloat(String(a.estimatedValue ?? "0")), 0);
                const isExpanded = expandedClient === client.id;

                return (
                  <div key={client.id} className="cyber-card overflow-hidden">
                    {/* Client Row */}
                    <div
                      className="flex items-center gap-4 p-4 cursor-pointer hover:bg-[#4169E1]/5 transition-colors"
                      onClick={() => setExpandedClient(isExpanded ? null : client.id)}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white font-bold flex-shrink-0">
                        {client.name?.[0]?.toUpperCase() ?? "C"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-[#F0F0FF]">{client.name ?? "Unknown Client"}</div>
                        <div className="text-xs text-[#F0F0FF]/50">{profile?.companyName ?? "No profile"} · {client.email}</div>
                      </div>
                      <div className="hidden md:flex items-center gap-6 text-center">
                        <div>
                          <div className="text-sm font-bold text-[#4169E1]">{clientApps.length}</div>
                          <div className="text-xs text-[#F0F0FF]/40">Apps</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#00FFFF]">{clientEmails.length}</div>
                          <div className="text-xs text-[#F0F0FF]/40">Emails</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-green-400">${approvedValue.toLocaleString()}</div>
                          <div className="text-xs text-[#F0F0FF]/40">Approved</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {profile?.isOnboarded ? (
                          <span className="text-xs px-2 py-0.5 rounded border text-green-400 border-green-400/30 bg-green-400/10">Active</span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded border text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10">Pending</span>
                        )}
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-[#F0F0FF]/40" /> : <ChevronDown className="w-4 h-4 text-[#F0F0FF]/40" />}
                      </div>
                    </div>

                    {/* Expanded Client Detail */}
                    {isExpanded && (
                      <div className="border-t border-[#4169E1]/15 bg-[#0A0A1A] p-5">
                        <div className="grid md:grid-cols-3 gap-5">
                          {/* Business Info */}
                          <div>
                            <h4 className="text-xs font-bold text-[#00FFFF] uppercase tracking-wider mb-3">Business Profile</h4>
                            {profile ? (
                              <div className="space-y-1.5 text-sm">
                                <div><span className="text-[#F0F0FF]/50">Company:</span> <span className="text-[#F0F0FF]">{profile.companyName}</span></div>
                                <div><span className="text-[#F0F0FF]/50">Industry:</span> <span className="text-[#F0F0FF]">{profile.industry ?? "—"}</span></div>
                                <div><span className="text-[#F0F0FF]/50">Revenue:</span> <span className="text-[#D4AF37]">{profile.annualRevenue ?? "—"}</span></div>
                                <div><span className="text-[#F0F0FF]/50">Funding Need:</span> <span className="text-[#00FFFF]">{profile.fundingNeed ?? "—"}</span></div>
                                <div><span className="text-[#F0F0FF]/50">Location:</span> <span className="text-[#F0F0FF]">{profile.location ?? "—"}</span></div>
                              </div>
                            ) : (
                              <p className="text-[#F0F0FF]/40 text-sm">Profile not completed yet.</p>
                            )}
                          </div>

                          {/* Application Summary */}
                          <div>
                            <h4 className="text-xs font-bold text-[#00FFFF] uppercase tracking-wider mb-3">Application Summary</h4>
                            <div className="space-y-2">
                              {[
                                { label: "Submitted", count: clientApps.filter(a => a.status === "submitted").length, color: "text-[#4169E1]" },
                                { label: "Approved", count: clientApps.filter(a => a.status === "approved").length, color: "text-green-400" },
                                { label: "Rejected", count: clientApps.filter(a => a.status === "rejected").length, color: "text-red-400" },
                                { label: "Pending", count: clientApps.filter(a => a.status === "pending").length, color: "text-[#D4AF37]" },
                              ].map(s => (
                                <div key={s.label} className="flex items-center justify-between">
                                  <span className="text-xs text-[#F0F0FF]/60">{s.label}</span>
                                  <span className={`text-sm font-bold ${s.color}`}>{s.count}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Quick Actions */}
                          <div>
                            <h4 className="text-xs font-bold text-[#00FFFF] uppercase tracking-wider mb-3">Quick Actions</h4>
                            <div className="space-y-2">
                              <a
                                href={`mailto:${client.email}?subject=Your Q-Empire FundingPilot Update`}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#4169E1]/30 text-[#4169E1] hover:bg-[#4169E1]/10 transition-all text-xs font-medium"
                              >
                                <Mail className="w-3.5 h-3.5" /> Email Client
                              </a>
                              <select
                                className="cyber-input text-xs py-1.5 w-full"
                                defaultValue={client.role}
                                onChange={e => updateUserRole.mutate({ userId: client.id, role: e.target.value as "user" | "admin" })}
                              >
                                <option value="user">Role: Client</option>
                                <option value="admin">Role: Admin</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ── Applications Tab ──────────────────────────────────────────────── */}
        {activeTab === "applications" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Client Applications</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Client</th>
                    <th>Status</th>
                    <th>Est. Value</th>
                    <th>Submitted</th>
                    <th>Update</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.applications ?? []).map(app => {
                    const clientUser = (overview?.users ?? []).find(u => u.id === app.userId);
                    return (
                      <>
                        <tr key={app.id}>
                          <td className="font-mono text-[#4169E1]">#{app.id}</td>
                          <td className="text-[#F0F0FF]/70">{clientUser?.name ?? `User #${app.userId}`}</td>
                          <td>
                            <span className={`px-2 py-0.5 rounded text-xs border ${STATUS_COLORS[app.status ?? "pending"]}`}>
                              {app.status}
                            </span>
                          </td>
                          <td className="text-[#D4AF37] font-semibold">${parseFloat(String(app.estimatedValue ?? "0")).toLocaleString()}</td>
                          <td className="text-[#F0F0FF]/50 text-xs">{app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : "—"}</td>
                          <td>
                            <select
                              className="cyber-input text-xs py-1 w-28"
                              value={app.status ?? "pending"}
                              onChange={e => updateAppStatus.mutate({ id: app.id, userId: app.userId, status: e.target.value as "draft" | "submitted" | "pending" | "approved" | "rejected" })}
                            >
                              {["draft", "submitted", "pending", "approved", "rejected"].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button onClick={() => setExpandedApp(expandedApp === app.id ? null : app.id)} className="text-[#F0F0FF]/40 hover:text-[#00FFFF] transition-colors">
                              {expandedApp === app.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </td>
                        </tr>
                        {expandedApp === app.id && (
                          <tr key={`${app.id}-exp`}>
                            <td colSpan={7} className="bg-[#0A0A1A] p-4">
                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <div className="text-xs font-bold text-[#00FFFF] mb-1 uppercase tracking-wider">Cover Letter</div>
                                  <p className="text-xs text-[#F0F0FF]/70 whitespace-pre-wrap leading-relaxed line-clamp-6">{app.coverLetter ?? "—"}</p>
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-[#00FFFF] mb-1 uppercase tracking-wider">Application</div>
                                  <p className="text-xs text-[#F0F0FF]/70 whitespace-pre-wrap leading-relaxed line-clamp-6">{app.applicationContent ?? "—"}</p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Opportunities Tab ─────────────────────────────────────────────── */}
        {activeTab === "opportunities" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Discovered Opportunities</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr><th>Name</th><th>Client</th><th>Type</th><th>Amount</th><th>Match</th><th>Status</th><th>Link</th></tr>
                </thead>
                <tbody>
                  {(allOpps ?? []).slice(0, 100).map(opp => {
                    const clientUser = (overview?.users ?? []).find(u => u.id === opp.userId);
                    return (
                      <tr key={opp.id}>
                        <td className="font-medium max-w-[180px] truncate">{opp.name}</td>
                        <td className="text-[#F0F0FF]/60 text-xs">{clientUser?.name ?? `#${opp.userId}`}</td>
                        <td><span className="text-xs px-2 py-0.5 rounded border text-[#4169E1] border-[#4169E1]/30 bg-[#4169E1]/10">{opp.type}</span></td>
                        <td className="text-[#D4AF37]">{opp.amount ?? "—"}</td>
                        <td className="text-green-400 font-bold">{opp.matchScore}%</td>
                        <td><span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[opp.status ?? "discovered"]}`}>{opp.status}</span></td>
                        <td>{opp.website && <a href={opp.website} target="_blank" rel="noreferrer" className="text-[#4169E1] hover:text-[#00FFFF]"><ExternalLink className="w-3.5 h-3.5" /></a>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Emails Tab ────────────────────────────────────────────────────── */}
        {activeTab === "emails" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Outreach Emails</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr><th>Client</th><th>Subject</th><th>Recipient</th><th>Status</th><th>Step</th><th>Sent</th></tr>
                </thead>
                <tbody>
                  {(overview?.emails ?? []).slice(0, 100).map(email => {
                    const clientUser = (overview?.users ?? []).find(u => u.id === email.userId);
                    return (
                      <tr key={email.id}>
                        <td className="text-[#F0F0FF]/70 text-xs">{clientUser?.name ?? `#${email.userId}`}</td>
                        <td className="max-w-[200px] truncate text-sm">{email.subject}</td>
                        <td className="text-[#F0F0FF]/60 text-xs">{email.recipientName || email.recipientEmail || "—"}</td>
                        <td><span className={`text-xs px-2 py-0.5 rounded border ${
                          email.status === "replied" ? "text-green-400 border-green-400/30 bg-green-400/10" :
                          email.status === "opened" ? "text-[#00FFFF] border-[#00FFFF]/30 bg-[#00FFFF]/10" :
                          email.status === "sent" ? "text-[#4169E1] border-[#4169E1]/30 bg-[#4169E1]/10" :
                          "text-[#F0F0FF]/40 border-[#F0F0FF]/10"
                        }`}>{email.status}</span></td>
                        <td className="text-[#F0F0FF]/60 text-xs">Step {email.followUpStep}</td>
                        <td className="text-[#F0F0FF]/50 text-xs">{email.sentAt ? new Date(email.sentAt).toLocaleDateString() : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
