import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicAdminAccounts, {
  type loader as adminAccountsLoader,
} from '~/routes/admin+/execution-providers+/rithmic+/admins+/_route';
import EditRithmicAdminAccount, {
  type loader,
  action,
} from '~/routes/admin+/execution-providers+/rithmic+/admins+/edit';
import { updateAdminAccount } from '~/services/rithmic/admin-accounts.server';
import type { ProviderAdminAccount, System } from '~/types/providers';

vi.mock('~/services/rithmic/admin-accounts.server', () => ({
  updateAdminAccount: vi.fn(),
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
    description: 'MockDescription',
    status: true,
    connectionStatus: 'status',
  },
];

const mockSystemOptions: { value: string; label: string }[] = [{ value: '1', label: 'Rithmic 01' }];

const setupTest = async () => {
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
          loader(): Awaited<ReturnType<typeof adminAccountsLoader>> {
            return { adminAccounts: mockAdminAccounts, systemOptions: mockSystemOptions };
          },
          children: [
            {
              path: '/admin/execution-providers/rithmic/admins/edit',
              Component: EditRithmicAdminAccount,
              loader(): Awaited<ReturnType<typeof loader>> {
                return { adminAccount: mockAdminAccounts[0] };
              },
              action,
            },
          ],
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/admins/edit?id=1']} />);

  const systemNameSelect = await screen.findByRole('combobox');
  const fcmIdInput = await screen.findByLabelText('FCM ID');
  const ibIdInput = await screen.findByLabelText('IB ID');
  const userIdInput = await screen.findByLabelText('User ID');
  const passwordInput = await screen.findByLabelText('Password');
  const descriptionInput = await screen.findByLabelText('Description (Optional)');
  const editAdminButton = await screen.findByTestId('edit-rithmic-admin-account-button');
  const cancelButton = await screen.findByText('Cancel');

  return {
    systemNameSelect,
    fcmIdInput,
    ibIdInput,
    userIdInput,
    passwordInput,
    descriptionInput,
    editAdminButton,
    cancelButton,
  };
};

// TODO: Add a test case for an error scenario after the error boundary is implemented
describe('Edit Rithmic Admin Accounts Route Component', () => {
  it('should validate all fields', async () => {
    const {
      systemNameSelect,
      fcmIdInput,
      ibIdInput,
      userIdInput,
      passwordInput,
      descriptionInput,
      editAdminButton,
    } = await setupTest();

    expect(systemNameSelect).toHaveTextContent(mockAdminAccounts[0].systemName);
    expect(fcmIdInput).toHaveValue(mockAdminAccounts[0].fcmId);
    expect(ibIdInput).toHaveValue(mockAdminAccounts[0].ibId);
    expect(userIdInput).toHaveValue(mockAdminAccounts[0].userId);
    expect(passwordInput).toHaveValue(mockAdminAccounts[0].password);
    expect(descriptionInput).toHaveValue(mockAdminAccounts[0].description);

    await userEvent.clear(fcmIdInput);
    await userEvent.clear(ibIdInput);
    await userEvent.clear(userIdInput);
    await userEvent.clear(passwordInput);
    await userEvent.clear(descriptionInput);

    await userEvent.click(editAdminButton);

    await screen.findByText('FCM ID is required');
    await screen.findByText('IB ID is required');
    await screen.findByText('User ID is required');
    await screen.findByText('Password is required');
  });

  it('should navigate between routes', async () => {
    const { cancelButton } = await setupTest();

    const closeButton = await screen.findByText('Close');
    await userEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const editButton = await screen.findByText('edit_document');
    await userEvent.click(editButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await userEvent.click(cancelButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('should handle a successful rithmic admin account update', async () => {
    (updateAdminAccount as Mock).mockResolvedValue(undefined);

    const { fcmIdInput, ibIdInput, userIdInput, passwordInput, descriptionInput, editAdminButton } =
      await setupTest();

    await userEvent.clear(fcmIdInput);
    await userEvent.type(fcmIdInput, 'Mock FCM');
    await userEvent.clear(ibIdInput);
    await userEvent.type(ibIdInput, 'Mock IB');
    await userEvent.clear(userIdInput);
    await userEvent.type(userIdInput, 'test-user');
    await userEvent.clear(passwordInput);
    await userEvent.type(passwordInput, 'password');
    await userEvent.clear(descriptionInput);
    await userEvent.type(descriptionInput, 'Mock Admin Account');

    await userEvent.click(editAdminButton);

    expect(updateAdminAccount).toHaveBeenCalledWith(
      mockAdminAccounts[0].id,
      {
        systemId: Number(mockSystemOptions[0].value),
        fcmId: 'Mock FCM',
        ibId: 'Mock IB',
        userId: 'test-user',
        password: 'password',
        description: 'Mock Admin Account',
      },
      expect.anything()
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // TODO: Update this test case once the error handling strategy is finalized
  it('should handle errors during system update', async () => {
    (updateAdminAccount as Mock).mockImplementationOnce(() => {
      const error = new AxiosError('Unprocessable data');
      error.response = {
        status: 422,
      } as AxiosError['response'];
      return Promise.reject(error);
    });

    const { editAdminButton } = await setupTest();

    await userEvent.click(editAdminButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
