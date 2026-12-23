import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout';
import HomePage from '@/pages/HomePage';

// Secondary routes are code-split so the home page loads faster.
const ProjectDetailsPage = lazy(() => import('@/pages/ProjectDetailsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
// Printable CV — standalone page (no navbar/footer) so it prints as a clean A4 sheet.
const CvPage = lazy(() => import('@/pages/CvPage'));
// The admin dashboard is a separate chunk — public visitors never download it.
const AdminApp = lazy(() => import('@/admin/AdminApp'));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          path="/cv"
          element={
            <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
              <CvPage />
            </Suspense>
          }
        />
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="projects/:slug" element={<ProjectDetailsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
