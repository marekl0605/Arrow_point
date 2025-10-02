import { parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { columns } from '~/components/tables/users/columns';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { Icon } from '~/components/ui/icon';
import { USER_ROLES } from '~/constants/roles';
import { assert } from '~/lib/assertions/utils';
import { DeleteUserSchema } from '~/schemas/user';
import { createApiClient } from '~/services/api.server';
import { deleteUser, getAllUsers } from '~/services/users.server';
import type { Route } from './+types/_route';

export const handle = {
  breadcrumb: () => ({
    title: 'Users Management',
    to: '/admin/users',
  }),
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // TODO: Protect route
  const apiClient = await createApiClient(request);
  const users = await getAllUsers(apiClient);
  // TODO: This is temporal until we have an endpoint filtered by roles
  return { users: users.filter((user) => USER_ROLES.includes(user.roleId)) };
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
        return dataWithSuccess({ result: submission.reply() }, 'User deleted successfully!');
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
          'An unexpected error occurred during user deletion'
        );
      }
    }
    default: {
      return dataWithError(null, 'Method not allowed');
    }
  }
};

const AdminPage: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { users } = loaderData;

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
        <DataTable columns={columns} data={users} />
      </Card>
      <Outlet />
    </>
  );
};

export default AdminPage;
