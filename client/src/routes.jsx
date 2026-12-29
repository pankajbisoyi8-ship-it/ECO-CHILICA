import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';
import Spinner from './components/ui/Spinner';

// Lazy-loaded pages for performance
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ReportPage = lazy(() => import('./pages/public/ReportPage'));
const ReportSuccessPage = lazy(() => import('./pages/public/ReportSuccessPage'));
const TrackPage = lazy(() => import('./pages/public/TrackPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const MapPage = lazy(() => import('./pages/map/MapPage'));
const ExplorePage = lazy(() => import('./pages/explore/ExplorePage'));
const SpeciesDetailPage = lazy(() => import('./pages/explore/SpeciesDetailPage'));
const PlaceDetailPage = lazy(() => import('./pages/explore/PlaceDetailPage'));
const GuidelinesPage = lazy(() => import('./pages/explore/GuidelinesPage'));
const WaterPage = lazy(() => import('./pages/water/WaterPage'));
const GalleryPage = lazy(() => import('./pages/gallery/GalleryPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminReportDetailPage = lazy(() => import('./pages/admin/AdminReportDetailPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));

const AdminLocationsPage = lazy(() => import('./pages/admin/content/AdminLocationsPage'));
const AdminSpeciesPage = lazy(() => import('./pages/admin/content/AdminSpeciesPage'));
const AdminListingsPage = lazy(() => import('./pages/admin/content/AdminListingsPage'));
const AdminGuidelinesPage = lazy(() => import('./pages/admin/content/AdminGuidelinesPage'));
const AdminWaterPage = lazy(() => import('./pages/admin/water/AdminWaterPage'));

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner size="lg" className="text-lagoon-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

// Role Guard (e.g. admin only)
const RoleRoute = ({ children, allowedRoles = ['admin'] }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!allowedRoles.includes(user?.role)) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="text-4xl">⛔</div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent">
          Access Restricted
        </h2>
        <p className="text-xs text-slate-500">
          This administrative view requires Chief Warden (Admin) credentials.
        </p>
      </div>
    );
  }

  return children;
};

// Public Layout Wrapper
const PublicLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Spinner size="lg" className="text-lagoon-600" />
        </div>
      }
    >
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />
        <Route
          path="/report"
          element={
            <PublicLayout>
              <ReportPage />
            </PublicLayout>
          }
        />
        <Route
          path="/report/success"
          element={
            <PublicLayout>
              <ReportSuccessPage />
            </PublicLayout>
          }
        />
        <Route
          path="/track"
          element={
            <PublicLayout>
              <TrackPage />
            </PublicLayout>
          }
        />
        <Route
          path="/map"
          element={
            <PublicLayout>
              <MapPage />
            </PublicLayout>
          }
        />
        <Route
          path="/explore"
          element={
            <PublicLayout>
              <ExplorePage />
            </PublicLayout>
          }
        />
        <Route
          path="/explore/species/:id"
          element={
            <PublicLayout>
              <SpeciesDetailPage />
            </PublicLayout>
          }
        />
        <Route
          path="/explore/places/:id"
          element={
            <PublicLayout>
              <PlaceDetailPage />
            </PublicLayout>
          }
        />
        <Route
          path="/guidelines"
          element={
            <PublicLayout>
              <GuidelinesPage />
            </PublicLayout>
          }
        />
        <Route
          path="/water"
          element={
            <PublicLayout>
              <WaterPage />
            </PublicLayout>
          }
        />
        <Route
          path="/gallery"
          element={
            <PublicLayout>
              <GalleryPage />
            </PublicLayout>
          }
        />
        <Route
          path="/about"
          element={
            <PublicLayout>
              <AboutPage />
            </PublicLayout>
          }
        />

        {/* ADMIN AUTH */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ADMIN MANAGEMENT DESK */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="reports/:id" element={<AdminReportDetailPage />} />
          <Route
            path="users"
            element={
              <RoleRoute allowedRoles={['admin']}>
                <AdminUsersPage />
              </RoleRoute>
            }
          />

          {/* Content & Water Management (Person 4 screens) */}
          <Route path="content/locations" element={<AdminLocationsPage />} />
          <Route path="content/species" element={<AdminSpeciesPage />} />
          <Route path="content/listings" element={<AdminListingsPage />} />
          <Route path="content/guidelines" element={<AdminGuidelinesPage />} />
          <Route path="water" element={<AdminWaterPage />} />
        </Route>

        {/* 404 NOT FOUND */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFoundPage />
            </PublicLayout>
          }
        />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
