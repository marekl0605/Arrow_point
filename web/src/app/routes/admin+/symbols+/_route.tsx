import { parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import type * as React from 'react';
import { Link, Outlet } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { columns } from '~/components/tables/symbols/columns';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { DataTable } from '~/components/ui/data-table';
import { Icon } from '~/components/ui/icon';
import { assert } from '~/lib/assertions/utils';
import { DeleteSymbolSchema } from '~/schemas/symbol';
import { createApiClient } from '~/services/api.server';
import { deleteSymbolById, getAllSymbols } from '~/services/symbols.server';
import type { Route } from './+types/_route';

export const handle = {
  breadcrumb: () => ({
    title: 'Symbols MetaData',
    to: '/admin/symbols',
  }),
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  // TODO: Protect route
  const apiClient = await createApiClient(request);
  const symbols = await getAllSymbols(apiClient);
  return { symbols };
};

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);
  const formData = await request.formData();

  switch (request.method) {
    case 'DELETE': {
      const submission = parseWithZod(formData, { schema: DeleteSymbolSchema });

      assert(submission.status === 'success', 'Invalid data received');

      try {
        await deleteSymbolById(submission.value, apiClient);
        return dataWithSuccess(
          { result: submission.reply() },
          'Supported Symbol deleted successfully!'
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
          'An unexpected error occurred during symbol deletion'
        );
      }
    }
    default: {
      return dataWithError(null, 'Method not allowed');
    }
  }
};

const SymbolsMetaDataPage: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { symbols } = loaderData;

  return (
    <>
      <Card>
        <div className="flex items-center gap-5 self-end">
          <Button className="font-bold" asChild>
            <Link to="./add">
              <Icon name="add" weight="600" />
              Add Symbol
            </Link>
          </Button>
        </div>
        <DataTable columns={columns} data={symbols} />
      </Card>
      <Outlet />
    </>
  );
};

export default SymbolsMetaDataPage;
