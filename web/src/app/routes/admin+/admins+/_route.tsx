import { parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { columns } from '~/components/tables/admins/columns';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { Icon } from '~/components/ui/icon';
import { ADMIN_ROLES } from '~/constants/roles';
import { assert } from '~/lib/assertions/utils';
import { DeleteUserSchema } from '~/schemas/user';
import { createApiClient } from '~/services/api.server';
import { deleteUser, getAllUsers } from '~/services/users.server';
import type { Route } from './+types/_route';

export const handle = {
  breadcrumb: () => ({
    title: 'Admin Management',
    to: '/admin/admins',
  }),
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // TODO: Protect route
  const apiClient = await createApiClient(request);
  const users = await getAllUsers(apiClient);
  // TODO: This is temporal until we have an endpoint filtered by roles
  const admins = users.filter((user) => ADMIN_ROLES.includes(user.roleId));
  return { admins };
};

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);
  const formData = await request.formData();

  switch (request.method) {
    case 'DELETE': {
      const submission = parseWithZod(formData, { schema: DeleteUserSchema });

      assert(submission.status === 'success', 'Invalid data received');

      try {
        await deleteUser(submission.value, apiClient);
        return dataWithSuccess({ result: submission.reply() }, 'Admin deleted successfully!');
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
          'An unexpected error occurred during admin deletion'
        );
      }
    }
    default: {
      return dataWithError(null, 'Method not allowed');
    }
  }
};

const AdminPage: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { admins } = loaderData;

  return (
    <>
      <Card>
        <div className="flex items-center gap-5 self-end">
          <Button className="font-bold" asChild>
            <Link to="./add">
              <Icon name="add" weight="600" />
              Add User
            </Link>
          </Button>
        </div>
        <DataTable columns={columns} data={admins} />
      </Card>
      <Outlet />
    </>
  );
};

export default AdminPage;
