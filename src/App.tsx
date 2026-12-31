import { Suspense, useCallback, useLayoutEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import AnimatedStars from "./components/AnimatedStars";
import { SiteMusicProvider } from "./components/SiteMusic";
import Index from "./pages/Index";
import Horoscope from "./pages/Horoscope";
import Kundali from "./pages/Kundali";
import Tarot from "./pages/Tarot";
import NotFound from "./pages/NotFound";
import LifeReading from "./pages/LifeReading";
import AstrologyHub from "./pages/AstrologyHub";

const queryClient = new QueryClient();
const minimumLoadingMs = 3000;

function PageLoadingState({ loading, onReady }: { loading: boolean; onReady?: () => void }) {
  useLayoutEffect(() => {
    const screen = document.getElementById("celestial-loading");
    const root = document.getElementById("root");
    if (!screen || !root) return;

    if (loading) {
      if (screen.hasAttribute("data-ready")) {
        screen.dataset.visibleSince = String(performance.now());
      }
      screen.removeAttribute("data-ready");
      screen.removeAttribute("aria-hidden");
      root.setAttribute("inert", "");
      root.setAttribute("aria-busy", "true");
      return;
    }

    screen.removeAttribute("data-failed");
    const revealPage = () => {
      if (screen.hasAttribute("data-failed")) return;
      screen.setAttribute("data-ready", "");
      screen.setAttribute("aria-hidden", "true");
      root.removeAttribute("inert");
      root.setAttribute("aria-busy", "false");
      onReady?.();
    };

    const visibleSince = Number(screen.dataset.visibleSince ?? performance.now());
    const remainingMs = minimumLoadingMs - (performance.now() - visibleSince);
    if (remainingMs <= 0) {
      revealPage();
      return;
    }

    const timer = window.setTimeout(revealPage, remainingMs);
    return () => window.clearTimeout(timer);
  }, [loading, onReady]);

  return null;
}

function RouteScroll() {
  const { hash, key } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash, key]);

  return null;
}

const App = () => {
  const [siteReady, setSiteReady] = useState(false);
  const markSiteReady = useCallback(() => setSiteReady(true), []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AnimatedStars className="celestial-page__stars" scene="page" tone="light" />
        <Toaster />
        <Sonner />
        <SiteMusicProvider ready={siteReady}>
          <BrowserRouter>
            <Suspense fallback={<PageLoadingState loading />}>
              <RouteScroll />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/astrology" element={<AstrologyHub />} />
                <Route path="/horoscope" element={<Horoscope />} />
                <Route path="/kundali" element={<Kundali />} />
                <Route path="/tarot" element={<Tarot />} />
                <Route path="/life-reading" element={<LifeReading />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <PageLoadingState loading={false} onReady={markSiteReady} />
            </Suspense>
          </BrowserRouter>
        </SiteMusicProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
