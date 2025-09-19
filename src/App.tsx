import { usePrivy } from '@privy-io/react-auth'
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { PrivyAuthProvider } from "@/lib/privy";
import { AppSidebar } from "@/components/dashboard/sidebar";
import { LandingPage } from "./components/landing/landing-page";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Contracts from "./pages/Contracts";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppContent() {
  const { ready, authenticated } = usePrivy()

  // Show loading state while Privy initializes
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  // Show landing page if not authenticated
  if (!authenticated) {
    return <LandingPage />
  }

  // Show main app if authenticated
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-white">
        {/* Sidebar - hidden on mobile, visible on desktop */}
        <div className="hidden lg:block">
          <AppSidebar />
        </div>
        
        {/* Main content */}
        <main className="flex-1 w-full lg:w-auto overflow-auto">
          {/* Mobile Header */}
          <div className="lg:hidden bg-white border-b border-blue-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-100 p-2">
                <span className="text-blue-600 text-sm">✨</span>
              </div>
              <h1 className="text-lg font-bold text-gray-900">Code Genie</h1>
            </div>
          </div>
          
          <div className="container mx-auto px-4 md:px-6 py-4 md:py-8 max-w-7xl">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/contracts" element={<Contracts />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <PrivyAuthProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </PrivyAuthProvider>
  </QueryClientProvider>
);

export default App;
