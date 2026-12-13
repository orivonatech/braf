import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import WorkspaceRoute from "@/components/WorkspaceRoute";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import WebsiteVisitTracker from "@/components/WebsiteVisitTracker";
import PublicScrollControls from "@/components/landing/PublicScrollControls";







const Register = lazy(() => import("./pages/Register"));
const ResetPassword = lazy(()=>import("./pages/ResetPassword"));
const Login = lazy(() => import("./pages/Login"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Resources = lazy(()=>import("./pages/Resources"));
const Programs = lazy(() => import("./pages/Programs"));
const Talents = lazy(() => import("./pages/Talents"));
const TrainingCertificate = lazy(() => import("./pages/TrainingCertificate"));
const DigitalSkillsEnrollment = lazy(() => import("./pages/DigitalSkillsEnrollment"));
const StudyPlayer = lazy(() => import("./pages/StudyPlayer"));
const TrainingModule = lazy(() => import("./pages/TrainingModule"));
const ProgramArticle = lazy(() => import("./pages/ProgramArticle"));
const LegalInformation = lazy(() => import("./pages/LegalInformation"));
const VirtualLabs = lazy(() => import("./pages/VirtualLabs"));
const BcdDecoder = lazy(() => import("./pages/BcdDecoder"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({defaultOptions:{queries:{staleTime:60_000,refetchOnWindowFocus:false,refetchOnReconnect:false}}});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <WebsiteVisitTracker/>
          <PublicScrollControls/>
          <Suspense fallback={<div role="status" className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<ProtectedRoute><WorkspaceRoute admin={false}><Dashboard /></WorkspaceRoute></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><WorkspaceRoute admin><AdminDashboard /></WorkspaceRoute></ProtectedRoute>} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/programs/:slug" element={<Programs />} />
            <Route path="/talents" element={<Talents />} />
            <Route path="/talents/:slug" element={<Talents />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:slug" element={<Resources />} />
            <Route path="/learning/certificates/:id" element={<TrainingCertificate />} />
            <Route path="/enroll" element={<DigitalSkillsEnrollment />} />
            <Route path="/enroll/:course" element={<DigitalSkillsEnrollment />} />
            <Route path="/labs" element={<ProtectedRoute><VirtualLabs /></ProtectedRoute>} />
            <Route path="/labs/:slug" element={<ProtectedRoute><VirtualLabs /></ProtectedRoute>} />
            <Route path="/labs/:slug/assessment" element={<ProtectedRoute><VirtualLabs assessment /></ProtectedRoute>} />
            <Route path="/labs/bcd-decoder" element={<ProtectedRoute><BcdDecoder /></ProtectedRoute>} />
            <Route path="/learn/:id" element={<StudyPlayer />} />
            <Route path="/programs/modules/:id" element={<TrainingModule />} />
            <Route path="/programs/articles/:id" element={<ProgramArticle />} />
            <Route path="/privacy" element={<LegalInformation kind="privacy" />} />
            <Route path="/terms" element={<LegalInformation kind="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
