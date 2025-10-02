import type * as React from 'react';
import { Outlet, redirect } from 'react-router';
import { AdminHeader } from '~/components/layout/AdminHeader';
import { AdminSidebar } from '~/components/layout/AdminSidebar';
import { SidebarProvider } from '~/components/ui/sidebar';
import { requireUserAuthToken } from '~/services/auth.server';
import type { Route } from './+types/_layout';

export const meta: Route.MetaFunction = () => {
  return [{ title: 'Admin Panel - ArrowPoint' }];
};

export const handle = {
  breadcrumb: () => ({
    title: 'Admin Panel',
    to: '/admin',
  }),
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // Protect admin routes - require authentication
  await requireUserAuthToken(request);

  const { pathname } = new URL(request.url);
  if (pathname === '/admin') {
    throw redirect('./users');
  }
  return null;
};

const AdminLayout: React.FC<Route.ComponentProps> = () => {
  return (
    <SidebarProvider
      className="flex h-full w-full flex-col justify-center py-4"
      defaultOpen={false}
    >
      <AdminSidebar />
      <div className="flex w-full flex-1 flex-col gap-6 pr-6 pl-20">
        {/*TODO: Pass the user's name as a prop once the API endpoint providing it is available*/}
        <AdminHeader />
        <Outlet />
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
