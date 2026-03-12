import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import Dashboard from "./pages/Dashboard";
import Agents from "./pages/Agents";
import AgentDetail from "./pages/AgentDetail";
import Calls from "./pages/Calls";
import KnowledgeBase from "./pages/KnowledgeBase";
import Automations from "./pages/Automations";
import WorkflowBuilder from "./pages/WorkflowBuilder";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/SettingsPage";
import VoiceTest from "./pages/VoiceTest";
import Voices from "./pages/Voices";
import Billing from "./pages/Billing";
import Shoran from "./pages/Shoran";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { RequireAuth } from "./components/RequireAuth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<RequireAuth><AppLayout><Dashboard /></AppLayout></RequireAuth>} />
          <Route path="/agents" element={<RequireAuth><AppLayout><Agents /></AppLayout></RequireAuth>} />
          <Route path="/agents/detail" element={<RequireAuth><AgentDetail /></RequireAuth>} />
          <Route path="/calls" element={<RequireAuth><AppLayout><Calls /></AppLayout></RequireAuth>} />
          <Route path="/knowledge" element={<RequireAuth><AppLayout><KnowledgeBase /></AppLayout></RequireAuth>} />
          <Route path="/automations" element={<RequireAuth><AppLayout><Automations /></AppLayout></RequireAuth>} />
          <Route path="/workflow-builder" element={<RequireAuth><WorkflowBuilder /></RequireAuth>} />
          <Route path="/analytics" element={<RequireAuth><AppLayout><Analytics /></AppLayout></RequireAuth>} />
          <Route path="/voices" element={<RequireAuth><AppLayout><Voices /></AppLayout></RequireAuth>} />
          <Route path="/billing" element={<RequireAuth><AppLayout><Billing /></AppLayout></RequireAuth>} />
          <Route path="/shoran" element={<RequireAuth><AppLayout><Shoran /></AppLayout></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><AppLayout><SettingsPage /></AppLayout></RequireAuth>} />
          <Route path="/voice-test" element={<RequireAuth><AppLayout><VoiceTest /></AppLayout></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
