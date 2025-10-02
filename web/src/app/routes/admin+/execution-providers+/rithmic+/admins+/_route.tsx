import { parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { columns } from '~/components/tables/providers/admin-accounts/columns';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { Icon } from '~/components/ui/icon';
import { assert } from '~/lib/assertions/utils';
import { DeleteAdminAccountSchema } from '~/schemas/providers/admin-accounts';
import { createApiClient } from '~/services/api.server';
import { deleteAdminAccount, getAllAdminAccounts } from '~/services/rithmic/admin-accounts.server';
import { getAllSystems } from '~/services/rithmic/systems.server';
import type { ProviderAdminAccount, System } from '~/types/providers';
import type { Route } from './+types/_route';

export const handle = {
  breadcrumb: () => [
    {
      title: 'Execution Providers',
    },
    {
      title: 'Rithmic',
    },
    {
      title: 'Admin Accounts',
      to: '/admin/execution-providers/rithmic/admins',
    },
  ],
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // TODO: Protect route
  const apiClient = await createApiClient(request);
  const adminAccounts = await getAllAdminAccounts(apiClient);
  const systems = await getAllSystems(apiClient);

  const mappedAdminAccounts: (ProviderAdminAccount & { systemName: System['name'] })[] =
    adminAccounts.map((adminAccount) => ({
      ...adminAccount,
      systemName: systems.find((system) => system.id === adminAccount.systemId)?.name as string,
    }));

  const systemOptions = systems.map((system) => ({
    value: system.id.toString(),
    label: system.name,
  }));

  return { adminAccounts: mappedAdminAccounts, systemOptions };
};

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);
  const formData = await request.formData();

  switch (request.method) {
    case 'DELETE': {
      const submission = parseWithZod(formData, { schema: DeleteAdminAccountSchema });

      assert(submission.status === 'success', 'Invalid data received');

      try {
        await deleteAdminAccount(submission.value, apiClient);
        return dataWithSuccess(
          { result: submission.reply() },
          'Rithmic Admin Account deleted successfully!'
        );
      } catch (error) {
        if (isAxiosError(error)) {
          switch (error.status) {
            case 400: {
              return dataWithError(
                { result: submission.reply() },
                error.response?.data.response.error
              );
            }
          }
        }
        return dataWithError(
          { result: submission.reply() },
          'An unexpected error occurred during Rithmic Admin Account deletion'
        );
      }
    }
    default: {
      return dataWithError(null, 'Method not allowed');
    }
  }
};

const RithmicAdminAccounts: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { adminAccounts, systemOptions } = loaderData;
  return (
    <>
      <Card>
        <div className="flex items-center gap-5 self-end">
          <Button className="font-bold" asChild>
            <Link to="./add" data-testid="add-admin-link">
              <Icon name="add" weight="600" />
              Add Admin
            </Link>
          </Button>
        </div>
        <DataTable columns={columns} data={adminAccounts} />
      </Card>
      <Outlet context={systemOptions} />
    </>
  );
};

export default RithmicAdminAccounts;
