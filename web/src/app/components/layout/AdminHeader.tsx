import { format } from 'date-fns';
import type * as React from 'react';
import { AdminBreadcrumbs } from '~/components/layout/AdminBreadcrumbs';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Logo } from '~/components/ui/logo';

const AdminHeader: React.FC = () => {
  return (
    <header className="flex w-full items-center justify-between rounded-2xl bg-card p-5 shadow-elevation-1">
      <div className="flex w-fit items-center gap-12">
        <Logo orientation="horizontal" variant="white" className="h-14" />
        <div className="flex w-fit flex-col gap-2.5">
          <AdminBreadcrumbs />
          <div className="flex flex-col">
            <span>{`Today is ${format(new Date(), 'EEEE, do MMMM yyyy')}`}</span>
            <h2 className="font-bold text-2xl">Welcome "name here"</h2>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-3.5">
        <Icon name="settings" className="text-2xl" />
        <Button className="font-bold">
          <Icon name="edit_square" weight="700" />
          Push Notification
        </Button>
      </div>
    </header>
  );
};

export { AdminHeader };
