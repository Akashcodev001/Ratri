import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import React from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { Header } from "./components/Header";
import { SmoothScroll } from "./components/layout/SmoothScroll";
import { SmartSuspense } from "./components/loading/SmartSuspense";
import { HomeSkeleton } from "./components/skeletons/HomeSkeleton";
import { RoomSkeleton } from "./components/skeletons/RoomSkeleton";
import { RatriIntro } from "./components/intro";
import { GoogleAnalytics } from "./components/analytics/GoogleAnalytics";
import { AdminAuthProvider } from "./admin/context/AdminAuthContext";

// Route-level Code Splitting for Production Bundle Optimization
const Home = React.lazy(() => import("./routes/Home").then(m => ({ default: m.Home })));
const Room = React.lazy(() => import("./routes/Room").then(m => ({ default: m.Room })));
const Features = React.lazy(() => import("./routes/Features").then(m => ({ default: m.Features })));
const FeatureDetailPage = React.lazy(() => import("./routes/FeatureDetailPage").then(m => ({ default: m.FeatureDetailPage })));
const GuidesIndexPage = React.lazy(() => import("./routes/GuidesPage").then(m => ({ default: m.GuidesIndexPage })));
const GuideDetailPage = React.lazy(() => import("./routes/GuidesPage").then(m => ({ default: m.GuideDetailPage })));
const HowItWorksPage = React.lazy(() => import("./routes/InfoPage").then(m => ({ default: m.HowItWorksPage })));
const AboutPage = React.lazy(() => import("./routes/InfoPage").then(m => ({ default: m.AboutPage })));
const ContactPage = React.lazy(() => import("./routes/InfoPage").then(m => ({ default: m.ContactPage })));
const PrivacyPage = React.lazy(() => import("./routes/InfoPage").then(m => ({ default: m.PrivacyPage })));
const TermsPage = React.lazy(() => import("./routes/InfoPage").then(m => ({ default: m.TermsPage })));
const NotFound = React.lazy(() => import("./routes/NotFound").then(m => ({ default: m.NotFound })));

// Admin Lazy Routes
const AdminLayout = React.lazy(() => import("./admin/components/AdminLayout").then(m => ({ default: m.AdminLayout })));
const AdminLoginPage = React.lazy(() => import("./admin/pages/AdminLoginPage").then(m => ({ default: m.AdminLoginPage })));
const AdminOverviewPage = React.lazy(() => import("./admin/pages/AdminOverviewPage").then(m => ({ default: m.AdminOverviewPage })));
const AdminAnalyticsPage = React.lazy(() => import("./admin/pages/AdminAnalyticsPage").then(m => ({ default: m.AdminAnalyticsPage })));
const AdminVisitorsPage = React.lazy(() => import("./admin/pages/AdminVisitorsPage").then(m => ({ default: m.AdminVisitorsPage })));
const AdminRoomsPage = React.lazy(() => import("./admin/pages/AdminRoomsPage").then(m => ({ default: m.AdminRoomsPage })));
const AdminLogsPage = React.lazy(() => import("./admin/pages/AdminLogsPage").then(m => ({ default: m.AdminLogsPage })));
const AdminSecurityPage = React.lazy(() => import("./admin/pages/AdminSecurityPage").then(m => ({ default: m.AdminSecurityPage })));
const AdminSettingsPage = React.lazy(() => import("./admin/pages/AdminSettingsPage").then(m => ({ default: m.AdminSettingsPage })));

// Prefetch helper for seamless room transition
export const prefetchRoomChunk = () => {
  import("./routes/Room");
};

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Caught component error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[hsl(var(--bg))] text-[hsl(var(--text))] p-6">
          <div className="max-w-md w-full ui-card p-6 rounded-2xl border border-[hsl(var(--border))] text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto font-bold text-xl border border-rose-500/20">
              !
            </div>
            <h2 className="text-lg font-bold text-[hsl(var(--text))]">Section Unavailable</h2>
            <p className="text-xs text-[hsl(var(--text-secondary))] leading-relaxed">
              Unable to load this section. Please try again or reload the page.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => this.setState({ hasError: false })}
                className="px-4 py-2 bg-[hsl(var(--surface-elevated))] text-[hsl(var(--text))] text-xs font-semibold rounded-lg hover:bg-[hsl(var(--border))] transition-colors cursor-pointer border border-[hsl(var(--border))]"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-[hsl(var(--accent))] text-white text-xs font-semibold rounded-lg hover:bg-[hsl(var(--accent-hover))] transition-colors cursor-pointer shadow-sm"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Layout() {
  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--text))] flex flex-col font-sans transition-colors duration-300">
      <SmoothScroll />
      <GoogleAnalytics />
      <Header />
      <div className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  // Public Admin Login Route (outside standard layout)
  {
    path: "/admin/login",
    element: (
      <SmartSuspense fallback={<HomeSkeleton />}>
        <AdminLoginPage />
      </SmartSuspense>
    ),
  },
  // Protected Admin Control Center Layout
  {
    path: "/admin",
    element: (
      <SmartSuspense fallback={<HomeSkeleton />}>
        <AdminLayout />
      </SmartSuspense>
    ),
    children: [
      {
        index: true,
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminOverviewPage />
          </SmartSuspense>
        ),
      },
      {
        path: "overview",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminOverviewPage />
          </SmartSuspense>
        ),
      },
      {
        path: "analytics",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminAnalyticsPage />
          </SmartSuspense>
        ),
      },
      {
        path: "visitors",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminVisitorsPage />
          </SmartSuspense>
        ),
      },
      {
        path: "rooms",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminRoomsPage />
          </SmartSuspense>
        ),
      },
      {
        path: "logs",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminLogsPage />
          </SmartSuspense>
        ),
      },
      {
        path: "security",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminSecurityPage />
          </SmartSuspense>
        ),
      },
      {
        path: "settings",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AdminSettingsPage />
          </SmartSuspense>
        ),
      },
    ],
  },
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <Home />
          </SmartSuspense>
        ),
      },
      {
        path: "/features",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <Features />
          </SmartSuspense>
        ),
      },
      {
        path: "/features/:slug",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <FeatureDetailPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/guides",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <GuidesIndexPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/guides/:slug",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <GuideDetailPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/how-it-works",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <HowItWorksPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/about",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <AboutPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/contact",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <ContactPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/privacy",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <PrivacyPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/terms",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <TermsPage />
          </SmartSuspense>
        ),
      },
      {
        path: "/r/:roomCode",
        element: (
          <SmartSuspense fallback={<RoomSkeleton />}>
            <Room />
          </SmartSuspense>
        ),
      },
      {
        path: "*",
        element: (
          <SmartSuspense fallback={<HomeSkeleton />}>
            <NotFound />
          </SmartSuspense>
        ),
      },
    ],
  },
]);

function App() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <RatriIntro />
        <RouterProvider router={router} />
      </AdminAuthProvider>
    </ThemeProvider>
  );
}

export default App;
