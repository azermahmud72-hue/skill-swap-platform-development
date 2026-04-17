import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { DashboardLayout } from "./pages/DashboardLayout";
import { LandingPage } from "./pages/LandingPage";
import { ExplorePage } from "./pages/ExplorePage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { DashboardHomePage } from "./pages/dashboard/DashboardHomePage";
import { SessionsPage } from "./pages/dashboard/SessionsPage";
import { MessagesPage } from "./pages/dashboard/MessagesPage";
import { BalancePage } from "./pages/dashboard/BalancePage";
import { SettingsPage as DashboardSettingsPage } from "./pages/dashboard/SettingsPage";
import { VideoRoomPage } from "./pages/dashboard/VideoRoomPage";
import { SkillsManagementPage } from "./pages/dashboard/SkillsManagementPage";
import { NotificationsPage } from "./pages/dashboard/NotificationsPage";
import { ReviewsPage } from "./pages/dashboard/ReviewsPage";
import { LanguageProvider } from "./context/LanguageContext";
import { SocketProvider } from "./context/SocketContext";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { loading, isAuthenticated } = useAuth();
  if (loading) return <div className="p-8 text-center text-[#5e6d55]">Yüklənir...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function DashboardWrapper() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Auth pages — no Navbar, no Footer */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/auth/login" element={<Navigate to="/login" replace />} />
      <Route path="/auth/register" element={<Navigate to="/register" replace />} />

      {/* Dashboard/Profile — Navbar yes, Footer no */}
      <Route element={<DashboardWrapper />}>
        <Route
          path="/dashboard/session/:id/room"
          element={
            <ProtectedRoute>
              <VideoRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHomePage />} />
          <Route path="skills" element={<SkillsManagementPage />} />
          <Route path="sessions" element={<SessionsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="balance" element={<BalancePage />} />
          <Route path="sessions/:id/video" element={<VideoRoomPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="settings" element={<DashboardSettingsPage />} />
        </Route>
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:uid"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Navigate to="/dashboard/settings" replace />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Public pages — Navbar + Footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/"} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
