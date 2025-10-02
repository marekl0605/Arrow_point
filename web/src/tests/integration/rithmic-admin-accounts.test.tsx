import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicAdminAccounts, {
  action,
  type loader,
} from '~/routes/admin+/execution-providers+/rithmic+/admins+/_route';
import { deleteAdminAccount } from '~/services/rithmic/admin-accounts.server';
import type { ProviderAdminAccount, System } from '~/types/providers';

vi.mock('~/services/rithmic/admin-accounts.server', () => ({
  deleteAdminAccount: vi.fn(),
}));

const mockAdminAccounts: (ProviderAdminAccount & { systemName: System['name'] })[] = [
  {
    id: 1,
    systemId: 1,
    systemName: 'Rithmic 01',
    fcmId: 'MockFCM',
    ibId: 'MockIB',
    userId: 'MockUser',
    password: 'password',
    description: null,
    status: true,
    connectionStatus: 'status',
  },
  {
    id: 2,
    systemId: 1,
    systemName: 'Rithmic 01',
    fcmId: 'MockFCM',
    ibId: 'MockIB',
    userId: 'MockUser',
    password: 'password',
    description: null,
    status: false,
    connectionStatus: 'status',
  },
];

const mockSystemOptions: { value: string; label: string }[] = [];

const setupTest = () => {
  const Stub = createRoutesStub([
    {
      path: '/admin',
      Component: AdminLayout,
      loader() {
        return null;
      },
      children: [
        {
          path: '/admin/execution-providers/rithmic/admins',
          Component: RithmicAdminAccounts,
          loader(): Awaited<ReturnType<typeof loader>> {
            return { adminAccounts: mockAdminAccounts, systemOptions: mockSystemOptions };
          },
          action,
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/admins']} />);
};

// TODO: Add a test case for an error scenario after the error boundary is implemented
describe('Rithmic Admin Accounts Route Component', () => {
  beforeEach(() => {
    setupTest();
  });

  it('should display rithmic admin accounts information correctly', async () => {
    // Verify table
    expect(await screen.findAllByRole('columnheader')).toHaveLength(6);
    expect(await screen.findByText('System Name')).toBeInTheDocument();
    expect(await screen.findByText('FCM ID')).toBeInTheDocument();
    expect(await screen.findByText('IB ID')).toBeInTheDocument();
    expect(await screen.findByText('User ID')).toBeInTheDocument();
    expect(await screen.findByText('Status')).toBeInTheDocument();
    expect(await screen.findByText('Actions')).toBeInTheDocument();
    expect(await screen.findAllByRole('row')).toHaveLength(3);
    expect(await screen.findByText('1-2 of 2'));

    // Verify data
    expect(await screen.findAllByText('Rithmic 01')).toHaveLength(2);
    expect(await screen.findAllByText('MockFCM')).toHaveLength(2);
    expect(await screen.findAllByText('MockIB')).toHaveLength(2);
    expect(await screen.findAllByText('MockUser')).toHaveLength(2);
    expect(await screen.findByText('Active')).toBeInTheDocument();
    expect(await screen.findByText('Inactive')).toBeInTheDocument();
    expect(await screen.findAllByText('edit_document')).toHaveLength(2);
    expect(await screen.findAllByText('delete')).toHaveLength(2);
  });

  it('should handle a successful rithmic admin account deletion', async () => {
    (deleteAdminAccount as Mock).mockResolvedValue(undefined);

    const deleteButtons = await screen.findAllByText('delete');

    await userEvent.click(deleteButtons[0]);

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(await screen.findByText('Admin Account will be permanently deleted'));

    await userEvent.click(await screen.findByText('CONFIRM'));

    expect(deleteAdminAccount).toHaveBeenCalledWith({ id: 1 }, expect.anything());

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  // TODO: Update this test case once the error handling strategy is finalized
  it('should handle an error during rithmic system deletion', async () => {
    (deleteAdminAccount as Mock).mockImplementationOnce(() => {
      const error = new AxiosError('Unprocessable data');
      error.response = {
        status: 422,
      } as AxiosError['response'];
      return Promise.reject(error);
    });

    const deleteButtons = await screen.findAllByText('delete');
    await userEvent.click(deleteButtons[0]);

    await userEvent.click(await screen.findByText('CONFIRM'));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });
});
