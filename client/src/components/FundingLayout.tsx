import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { useLocation } from "wouter";
import {
  Zap, LayoutDashboard, Target, Rocket, Send, Calendar,
  FileText, Settings, LogOut, Crown, ChevronRight, Users,
  Shield, Menu, X
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  badge?: string;
}

const navItems: NavItem[] = [
  { icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard", path: "/dashboard" },
  { icon: <FileText className="w-5 h-5" />, label: "My Profile", path: "/onboarding" },
  { icon: <Target className="w-5 h-5" />, label: "Discover Funding", path: "/discover", badge: "AI" },
  { icon: <Rocket className="w-5 h-5" />, label: "Applications", path: "/applications" },
  { icon: <Send className="w-5 h-5" />, label: "Outreach", path: "/outreach" },
  { icon: <Calendar className="w-5 h-5" />, label: "Follow-Ups", path: "/followups" },
];

interface FundingLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function FundingLayout({ children, title }: FundingLayoutProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0A0A1A] flex items-center justify-center">
        <div className="cyber-card p-10 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
            <Zap className="w-8 h-8 text-[#00FFFF]" />
          </div>
          <h2 className="text-2xl font-bold mb-3 gradient-text-ocean">Sign In Required</h2>
          <p className="text-[#F0F0FF]/60 mb-6">Access the Q-Empire FundingPilot platform to start your funding journey.</p>
          <button onClick={() => startLogin()} className="btn-cyber w-full py-3">
            Sign In with Q-Empire
          </button>
        </div>
      </div>
    );
  }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-[#0D0D2B] border-r border-[#4169E1]/20 w-64">
      {/* Logo */}
      <div className="p-5 border-b border-[#4169E1]/20">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full bg-[#00FFFF]/20 border border-[#00FFFF]/40 flex items-center justify-center animate-pulse-glow flex-shrink-0">
            <Zap className="w-5 h-5 text-[#00FFFF]" />
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4AF37] flex items-center justify-center text-[7px]">👑</div>
          </div>
          <div>
            <div className="font-bold text-sm gradient-text-ocean leading-tight">Q-Empire</div>
            <div className="text-[#00FFFF] font-semibold text-xs">FundingPilot</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          return (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              className={`sidebar-nav-item w-full text-left ${isActive ? "active" : ""}`}
            >
              <span className={isActive ? "text-[#00FFFF]" : "text-[#F0F0FF]/50"}>{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#4169E1]/30 text-[#00FFFF] border border-[#4169E1]/40">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Admin link if admin */}
        {user?.role === "admin" && (
          <button
            onClick={() => { navigate("/admin"); setSidebarOpen(false); }}
            className={`sidebar-nav-item w-full text-left ${location === "/admin" ? "active" : ""}`}
          >
            <Shield className={`w-5 h-5 ${location === "/admin" ? "text-[#00FFFF]" : "text-[#D4AF37]/70"}`} />
            <span>Admin Panel</span>
            <Crown className="w-3 h-3 text-[#D4AF37]" />
          </button>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-[#4169E1]/20">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-[#F0F0FF] truncate">{user?.name ?? "User"}</div>
            <div className="text-xs text-[#F0F0FF]/50 truncate">{user?.email ?? ""}</div>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="sidebar-nav-item w-full text-left text-[#F0F0FF]/40 hover:text-red-400"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>

      {/* Michelle mascot accent */}
      <div className="px-4 pb-4">
        <div className="cyber-card-purple p-3 flex items-center gap-3">
          <span className="text-2xl">🧜🏾‍♀️</span>
          <div>
            <div className="text-[#D4AF37] text-xs font-bold">Michelle says:</div>
            <div className="text-[#F0F0FF]/60 text-xs">"Your funding is waiting. Let's go get it!"</div>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen bg-[#0A0A1A] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex flex-col">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 border-b border-[#4169E1]/20 bg-[#0D0D2B]/80 backdrop-blur-sm flex items-center px-4 gap-4 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 rounded-lg border border-[#4169E1]/30 flex items-center justify-center text-[#F0F0FF]/60 hover:text-[#00FFFF] transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
          <h1 className="font-bold text-[#F0F0FF] text-lg flex-1" style={{ fontFamily: "Space Grotesk" }}>
            {title}
          </h1>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#4169E1] to-[#BF00FF] flex items-center justify-center text-white text-xs font-bold">
              {user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 cyber-grid-bg">
          {children}
        </main>
      </div>
    </div>
  );
}
