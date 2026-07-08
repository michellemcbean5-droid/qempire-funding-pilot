import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import FundingLayout from "@/components/FundingLayout";
import { toast } from "sonner";
import {
  Shield, Users, Target, Rocket, Mail, Crown, Building2,
  ChevronDown, ChevronUp, ExternalLink, CheckCircle2,
  XCircle, Clock, DollarSign, BarChart3, Eye
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  new: "text-[#00FFFF] bg-[#00FFFF]/10 border-[#00FFFF]/30",
  contacted: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
  in_progress: "text-[#BF00FF] bg-[#BF00FF]/10 border-[#BF00FF]/30",
  completed: "text-green-400 bg-green-400/10 border-green-400/30",
  closed: "text-[#F0F0FF]/30 bg-[#F0F0FF]/5 border-[#F0F0FF]/10",
  submitted: "text-[#4169E1] bg-[#4169E1]/10 border-[#4169E1]/30",
  approved: "text-green-400 bg-green-400/10 border-green-400/30",
  rejected: "text-red-400 bg-red-400/10 border-red-400/30",
  pending: "text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/30",
};

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "profiles" | "applications" | "opportunities">("overview");
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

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

  const tabs = [
    { id: "overview", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "users", label: "Users", icon: <Users className="w-4 h-4" /> },
    { id: "profiles", label: "Businesses", icon: <Building2 className="w-4 h-4" /> },
    { id: "applications", label: "Applications", icon: <Rocket className="w-4 h-4" /> },
    { id: "opportunities", label: "Opportunities", icon: <Target className="w-4 h-4" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0A0A1A] text-[#F0F0FF]">
      {/* Admin Header */}
      <header className="border-b border-[#D4AF37]/30 bg-[#0D0D2B] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center glow-gold">
              <Crown className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-[#F0F0FF] flex items-center gap-2">
                <span className="gradient-text-gold">Q-Empire Admin Panel</span>
                <Shield className="w-4 h-4 text-[#D4AF37]" />
              </h1>
              <p className="text-xs text-[#F0F0FF]/50">Signed in as {user?.name} · Administrator</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧜🏾‍♀️</span>
            <a href="/dashboard" className="text-sm text-[#F0F0FF]/60 hover:text-[#00FFFF] transition-colors flex items-center gap-1">
              <Eye className="w-4 h-4" /> User View
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Users", value: overview?.users.length ?? 0, icon: <Users className="w-5 h-5" />, color: "blue" },
            { label: "Businesses", value: overview?.profiles.length ?? 0, icon: <Building2 className="w-5 h-5" />, color: "purple" },
            { label: "Applications", value: overview?.applications.length ?? 0, icon: <Rocket className="w-5 h-5" />, color: "aqua" },
            { label: "Approved Value", value: `$${totalApprovedValue.toLocaleString()}`, icon: <DollarSign className="w-5 h-5" />, color: "gold" },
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
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#4169E1]/20 pb-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px ${
                activeTab === tab.id
                  ? "border-[#D4AF37] text-[#D4AF37]"
                  : "border-transparent text-[#F0F0FF]/50 hover:text-[#F0F0FF]"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="grid lg:grid-cols-2 gap-6 animate-fade-in-up">
            {/* Recent Users */}
            <div className="cyber-card p-5">
              <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-[#4169E1]" /> Recent Users
              </h3>
              <div className="space-y-2">
                {(overview?.users ?? []).slice(0, 8).map(u => (
                  <div key={u.id} className="flex items-center gap-3 p-2 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#F0F0FF] truncate">{u.name ?? "Unknown"}</div>
                      <div className="text-xs text-[#F0F0FF]/40 truncate">{u.email}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border ${u.role === "admin" ? "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10" : "text-[#F0F0FF]/40 border-[#F0F0FF]/10"}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="cyber-card p-5">
              <h3 className="font-bold text-[#F0F0FF] mb-4 flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[#BF00FF]" /> Recent Applications
              </h3>
              <div className="space-y-2">
                {(overview?.applications ?? []).slice(0, 8).map(app => (
                  <div key={app.id} className="flex items-center gap-3 p-2 rounded-lg bg-[#0A0A1A] border border-[#4169E1]/10">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      app.status === "approved" ? "bg-green-400" :
                      app.status === "rejected" ? "bg-red-400" :
                      app.status === "submitted" ? "bg-[#4169E1]" : "bg-[#D4AF37]"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[#F0F0FF]/70">App #{app.id} · User #{app.userId}</div>
                      <div className="text-xs text-[#F0F0FF]/40">Est. ${parseFloat(String(app.estimatedValue ?? "0")).toLocaleString()}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[app.status ?? "pending"]}`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Platform Users</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(allUsers ?? []).map(u => (
                    <tr key={u.id}>
                      <td className="font-mono text-[#4169E1]">#{u.id}</td>
                      <td className="font-medium">{u.name ?? "—"}</td>
                      <td className="text-[#F0F0FF]/60">{u.email ?? "—"}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded text-xs border ${u.role === "admin" ? "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10" : "text-[#F0F0FF]/40 border-[#F0F0FF]/10"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="text-[#F0F0FF]/50 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <select
                          className="cyber-input text-xs py-1 w-24"
                          value={u.role}
                          onChange={e => updateUserRole.mutate({ userId: u.id, role: e.target.value as "user" | "admin" })}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Businesses Tab */}
        {activeTab === "profiles" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Business Profiles</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Revenue</th>
                    <th>Funding Need</th>
                    <th>Onboarded</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {(allProfiles ?? []).map(p => (
                    <tr key={p.id}>
                      <td className="font-medium">{p.companyName}</td>
                      <td className="text-[#F0F0FF]/60">{p.industry ?? "—"}</td>
                      <td className="text-[#D4AF37]">{p.annualRevenue ?? "—"}</td>
                      <td className="text-[#00FFFF]">{p.fundingNeed ?? "—"}</td>
                      <td>
                        {p.isOnboarded ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#D4AF37]" />
                        )}
                      </td>
                      <td>
                        <a
                          href={`mailto:michellemcbean5@gmail.com?subject=Re: ${p.companyName} Funding`}
                          className="text-xs text-[#00FFFF] hover:underline flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" /> Email
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Applications</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Status</th>
                    <th>Est. Value</th>
                    <th>Submitted</th>
                    <th>Update Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.applications ?? []).map(app => (
                    <>
                      <tr key={app.id}>
                        <td className="font-mono text-[#4169E1]">#{app.id}</td>
                        <td className="text-[#F0F0FF]/60">User #{app.userId}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-xs border ${STATUS_COLORS[app.status ?? "pending"]}`}>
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
                          <select
                            className="cyber-input text-xs py-1 w-28"
                            value={app.status ?? "pending"}
                            onChange={e => updateAppStatus.mutate({
                              id: app.id,
                              userId: app.userId,
                              status: e.target.value as "draft" | "submitted" | "pending" | "approved" | "rejected"
                            })}
                          >
                            {["draft", "submitted", "pending", "approved", "rejected"].map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            onClick={() => setExpandedRow(expandedRow === app.id ? null : app.id)}
                            className="text-[#F0F0FF]/40 hover:text-[#00FFFF] transition-colors"
                          >
                            {expandedRow === app.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>
                      {expandedRow === app.id && (
                        <tr key={`${app.id}-expanded`}>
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Opportunities Tab */}
        {activeTab === "opportunities" && (
          <div className="cyber-card p-5 animate-fade-in-up">
            <h3 className="font-bold text-[#F0F0FF] mb-4">All Discovered Opportunities</h3>
            <div className="overflow-x-auto">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Match</th>
                    <th>Status</th>
                    <th>Link</th>
                  </tr>
                </thead>
                <tbody>
                  {(allOpps ?? []).slice(0, 50).map(opp => (
                    <tr key={opp.id}>
                      <td className="font-medium max-w-[200px] truncate">{opp.name}</td>
                      <td>
                        <span className="text-xs px-2 py-0.5 rounded border text-[#4169E1] border-[#4169E1]/30 bg-[#4169E1]/10">
                          {opp.type}
                        </span>
                      </td>
                      <td className="text-[#D4AF37]">{opp.amount ?? "—"}</td>
                      <td className="text-green-400 font-bold">{opp.matchScore}%</td>
                      <td>
                        <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_COLORS[opp.status ?? "discovered"]}`}>
                          {opp.status}
                        </span>
                      </td>
                      <td>
                        {opp.website && (
                          <a href={opp.website} target="_blank" rel="noreferrer" className="text-[#4169E1] hover:text-[#00FFFF] transition-colors">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Owner Contact Info */}
        <div className="cyber-card p-5 border-[#D4AF37]/30">
          <div className="flex items-center gap-3 mb-3">
            <Crown className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="font-bold text-[#D4AF37]">Owner Quick Contact</h3>
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href="mailto:michellemcbean5@gmail.com"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4169E1]/15 border border-[#4169E1]/30 text-[#4169E1] hover:bg-[#4169E1]/25 transition-colors text-sm font-medium"
            >
              <Mail className="w-4 h-4" /> michellemcbean5@gmail.com
            </a>
            <a
              href="tel:9284900209"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/25 transition-colors text-sm font-medium"
            >
              <PhoneIcon className="w-4 h-4" /> (928) 490-0209
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function PhoneIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
