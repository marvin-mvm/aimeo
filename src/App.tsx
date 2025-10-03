
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useFacebookPixel } from "@/hooks/useFacebookPixel";
import Landing from "./pages/Landing";
import EcomLanding from "./pages/EcomLanding";
import OctoberLanding from "./pages/OctoberLanding";
import October1Landing from "./pages/October1Landing";
import October2Landing from "./pages/October2Landing";
import October3Landing from "./pages/October3Landing";
import October4Landing from "./pages/October4Landing";
import AISearch from "./pages/AISearch";
import Search from "./pages/Search";
import Auth from "./pages/Auth";
import ProfileView from "./pages/ProfileView";
import MyProfile from "./pages/MyProfile";
import Settings from "./pages/Settings";
import Billing from "./pages/Billing";
import Credits from "./pages/Credits";
import ImageGeneration from "./pages/ImageGeneration";
import TermsOfService from "./pages/TermsOfService";
import { FacebookPixelProvider } from "@/components/FacebookPixelProvider";
import { TierProvider } from "@/contexts/TierContext";
import NotFound from "./pages/NotFound";
import ApiDirectory from "./pages/ApiDirectory";
import AimeoMarkdowns from "./pages/AimeoMarkdowns";
import AiMe from "./pages/AiMe";
import AiMeWaitlist from "./pages/AiMeWaitlist";
import AimeoLanding from "./pages/AimeoLanding";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <FacebookPixelProvider>
          <TierProvider>
            <Routes>
            <Route path="/" element={<October3Landing />} />
            <Route path="/shippedweek6" element={<AimeoLanding />} />
            <Route path="/waitlist" element={<AiMeWaitlist />} />
            <Route path="/ecom" element={<EcomLanding />} />
          <Route path="/october" element={<OctoberLanding />} />
          <Route path="/october1" element={<October1Landing />} />
          <Route path="/october2" element={<October2Landing />} />
          <Route path="/october3" element={<October3Landing />} />
          <Route path="/october4" element={<October4Landing />} />
            <Route path="/landing" element={<Landing />} />
            <Route path="/search" element={<Search />} />
            <Route path="/ai-search" element={<AISearch />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/myprofile" element={<MyProfile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/image-generator" element={<ImageGeneration />} />
            <Route path="/profile/:id" element={<ProfileView />} />
            {/* Sitemap handled by edge function directly */}
            <Route path="/api-directory" element={<ApiDirectory />} />
            <Route path="/aimeo-markdowns" element={<AimeoMarkdowns />} />
            <Route path="/ai-summaries" element={<AimeoMarkdowns />} /> {/* Legacy redirect */}
            <Route path="/ai-me" element={<AiMe />} />
            <Route path="/ai-me-waitlist" element={<AiMeWaitlist />} />
            <Route path="/aimeo" element={<AimeoLanding />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </TierProvider>
        </FacebookPixelProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
