import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// --- COMPONENTS ---
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout'; // <--- IMPORT OBLIGATOIRE ICI

// --- PAGES PUBLIQUES ---
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import ApplyJob from './pages/ApplyJob';
import CompanyPublicProfile from './pages/CompanyPublicProfile';

// --- PAGES CANDIDAT ---
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateCV from './pages/candidate/CandidateCV';
import CandidateApplications from './pages/candidate/CandidateApplications';
import CandidateFavorites from './pages/candidate/CandidateFavorites';
import CandidateAlerts from './pages/candidate/CandidateAlerts';

// --- PAGES ENTREPRISE ---
import CompanyDashboard from './pages/company/CompanyDashboard';
import PostJob from './pages/company/PostJob';
import ManageJobs from './pages/company/ManageJobs';
import CompanyProfile from './pages/company/CompanyProfile';
import ReviewApplications from './pages/company/ReviewApplications';

// --- PAGES ADMIN ---
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminJobs from './pages/admin/AdminJobs';

// Composant pour cacher la Navbar sur les pages dashboard
const MainLayout = ({ children }) => {
  const location = useLocation();
  const hideNavbarPrefixes = ['/admin', '/dashboard', '/entreprise', '/candidat'];
  const shouldHideNavbar = hideNavbarPrefixes.some(prefix => location.pathname.startsWith(prefix));

  return (
    <>
      {!shouldHideNavbar && <Navbar />}
      {children}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right" 
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b', 
              color: '#fff',
              borderRadius: '16px',
              padding: '16px',
              fontWeight: '600',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        
        <MainLayout>
          <Routes>
            {/* ================= ROUTES PUBLIQUES ================= */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/offres" element={<Jobs />} />
            <Route path="/offres/:id" element={<JobDetail />} />
            <Route path="/entreprise/public/:id" element={<CompanyPublicProfile />} />

            {/* ================= ROUTES ADMIN (CORRIGÉES) ================= */}
            {/* Le DashboardLayout est le PARENT. Il contient le Sidebar. */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout /> 
              </ProtectedRoute>
            }>
              {/* Ces pages s'affichent DANS l'Outlet du DashboardLayout */}
              <Route index element={<AdminDashboard />} /> {/* /admin */}
              <Route path="users" element={<AdminUsers />} /> {/* /admin/users */}
              <Route path="jobs" element={<AdminJobs />} /> {/* /admin/jobs */}
            </Route>

            {/* ================= ROUTES CANDIDAT ================= */}
            {/* Note: Pour l'instant tu as laissé l'ancien système ici, c'est fonctionnel mais moins fluide. */}
            {/* Tu pourras appliquer la même logique "Nested Route" plus tard si tu veux. */}
            <Route path="/dashboard-candidat" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <CandidateDashboard />
              </ProtectedRoute>
            } />
            <Route path="/postuler/:jobId" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <ApplyJob />
              </ProtectedRoute>
            } />
            <Route path="/candidat/cv" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <CandidateCV />
              </ProtectedRoute>
            } />
            <Route path="/candidat/applications" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <CandidateApplications />
              </ProtectedRoute>
            } />
            <Route path="/candidat/favoris" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <CandidateFavorites />
              </ProtectedRoute>
            } />
            <Route path="/candidat/alertes" element={
              <ProtectedRoute allowedRoles={['candidat']}>
                <CandidateAlerts />
              </ProtectedRoute>
            } />

            {/* ================= ROUTES ENTREPRISE ================= */}
            <Route path="/dashboard-entreprise" element={
              <ProtectedRoute allowedRoles={['entreprise']}>
                <CompanyDashboard />
              </ProtectedRoute>
            } />
            <Route path="/entreprise/publier" element={
              <ProtectedRoute allowedRoles={['entreprise']}>
                <PostJob />
              </ProtectedRoute>
            } />
            <Route path="/entreprise/offres" element={
              <ProtectedRoute allowedRoles={['entreprise']}>
                <ManageJobs />
              </ProtectedRoute>
            } />
            <Route path="/entreprise/jobs/:jobId/applications" element={
              <ProtectedRoute allowedRoles={['entreprise']}>
                <ReviewApplications />
              </ProtectedRoute>
            } />
            <Route path="/entreprise/profil" element={
              <ProtectedRoute allowedRoles={['entreprise']}>
                <CompanyProfile />
              </ProtectedRoute>
            } />

            {/* ================= CATCH ALL ================= */}
            <Route path="*" element={<Navigate to="/" replace />} />
            
          </Routes>
        </MainLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;