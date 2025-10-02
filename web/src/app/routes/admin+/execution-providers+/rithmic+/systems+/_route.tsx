import { parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { columns } from '~/components/tables/providers/systems/columns';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { Icon } from '~/components/ui/icon';
import { assert } from '~/lib/assertions/utils';
import { DeleteSystemSchema } from '~/schemas/providers/systems';
import { createApiClient } from '~/services/api.server';
import { deleteSystem, getAllSystems } from '~/services/rithmic/systems.server';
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
      title: 'Systems',
      to: '/admin/execution-providers/rithmic/systems',
    },
  ],
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // TODO: Protect route
  const apiClient = await createApiClient(request);
  const systems = await getAllSystems(apiClient);
  return { systems };
};

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);
  const formData = await request.formData();

  switch (request.method) {
    case 'DELETE': {
      const submission = parseWithZod(formData, { schema: DeleteSystemSchema });

      assert(submission.status === 'success', 'Invalid data received');

      try {
        await deleteSystem(submission.value, apiClient);
        return dataWithSuccess(
          { result: submission.reply() },
          'Rithmic System deleted successfully!'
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
          'An unexpected error occurred during Rithmic System deletion'
        );
      }
    }
    default: {
      return dataWithError(null, 'Method not allowed');
    }
  }
};

const RithmicSystems: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { systems } = loaderData;
  return (
    <>
      <Card>
        <div className="flex items-center gap-5 self-end">
          <Button className="font-bold" asChild>
            <Link to="./add" data-testid="add-system-link">
              <Icon name="add" weight="600" />
              Add System
            </Link>
          </Button>
        </div>
        <DataTable columns={columns} data={systems} />
      </Card>
      <Outlet />
    </>
  );
};

export default RithmicSystems;
