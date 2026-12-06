import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import { AboutPage, ArticlePage, AuthPage, BadgePage, Business, FaqPage, Landing, LearnIndex, NotFound, PrivacyPage, ToolPage } from './public/Pages';
import { TOOL_PAGES } from './lib/content';

// The signed-in app is split into lazy chunks so the public pages stay light.
const AppLayout = lazy(() => import('./app/AppLayout'));
const AppHome = lazy(() => import('./app/AppHome'));
const Library = lazy(() => import('./app/Library'));
const CodeDetail = lazy(() => import('./app/CodeDetail'));
const Analytics = lazy(() => import('./app/Analytics'));
const Admin = lazy(() => import('./app/Admin'));
const Settings = lazy(() => import('./app/Settings'));
const ScanRoute = lazy(() => import('./app/routes').then((m) => ({ default: m.ScanRoute })));
const CreateRoute = lazy(() => import('./app/routes').then((m) => ({ default: m.CreateRoute })));

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
        {TOOL_PAGES.map((t) => <Route key={t.path} path={t.path.slice(1)} element={<ToolPage path={t.path} />} />)}
        <Route path="business" element={<Business />} />
        <Route path="learn" element={<LearnIndex />} />
        <Route path="learn/:slug" element={<ArticlePage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="badge" element={<BadgePage />} />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
        <Route path="reset" element={<AuthPage mode="reset" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="app" element={<AppLayout />}>
        <Route index element={<AppHome />} />
        <Route path="scan" element={<ScanRoute />} />
        <Route path="create" element={<CreateRoute />} />
        <Route path="library" element={<Library />} />
        <Route path="codes/:id" element={<CodeDetail />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="admin" element={<Admin />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
