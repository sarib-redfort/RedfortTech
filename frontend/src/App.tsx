import React, { Suspense, lazy } from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { SiteApp } from './site/SiteApp';

/**
 * The admin CMS (and its editor/table dependencies) is a separate chunk, so
 * public visitors never download it.
 */
const AdminApp = lazy(() => import('./admin/AdminApp'));

const Root: React.FC = () => {
  const { currentPath } = useRouter();
  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    return (
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-ink-muted">Loading…</div>}>
        <AdminApp />
      </Suspense>
    );
  }
  return <SiteApp />;
};

export default function App() {
  return (
    <RouterProvider>
      <Root />
    </RouterProvider>
  );
}
