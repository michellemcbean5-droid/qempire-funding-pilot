import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Onboarding from "./pages/Onboarding";
import Discover from "./pages/Discover";
import Applications from "./pages/Applications";
import Outreach from "./pages/Outreach";
import FollowUps from "./pages/FollowUps";
import Admin from "./pages/Admin";

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />

      {/* Authenticated App Routes */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/discover" component={Discover} />
      <Route path="/applications" component={Applications} />
      <Route path="/outreach" component={Outreach} />
      <Route path="/followups" component={FollowUps} />

      {/* Admin — RBAC enforced inside the component */}
      <Route path="/admin" component={Admin} />

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster
            theme="dark"
            toastOptions={{
              style: {
                background: "#0D0D2B",
                border: "1px solid rgba(65, 105, 225, 0.3)",
                color: "#F0F0FF",
              },
            }}
          />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
