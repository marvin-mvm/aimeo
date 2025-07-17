
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useFacebookPixel } from "@/hooks/useFacebookPixel";
import Landing from "./pages/Landing";
import EcomLanding from "./pages/EcomLanding";
import AISearch from "./pages/AISearch";
import Auth from "./pages/Auth";
import ProfileView from "./pages/ProfileView";
import MyProfile from "./pages/MyProfile";
import Settings from "./pages/Settings";
import Billing from "./pages/Billing";
import { FacebookPixelProvider } from "@/components/FacebookPixelProvider";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <FacebookPixelProvider>
          <Routes>
            <Route path="/" element={<EcomLanding />} />
            <Route path="/landing" element={<Landing />} />
            <Route path="/search" element={<AISearch />} />
            <Route path="/ai-search" element={<AISearch />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/myprofile" element={<MyProfile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/profile/:id" element={<ProfileView />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </FacebookPixelProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
