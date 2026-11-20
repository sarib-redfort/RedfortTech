import React from 'react';
import { CMSProvider, useCMS } from '../context/CMSContext';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout } from './AdminLayout';

const AdminGate: React.FC = () => {
  const { isAuthenticated } = useCMS();
  return isAuthenticated ? <AdminLayout /> : <AdminLoginPage />;
};

/** Admin CMS entry, loaded lazily from App.tsx. */
export default function AdminApp() {
  return (
    <CMSProvider>
      <AdminGate />
    </CMSProvider>
  );
}
