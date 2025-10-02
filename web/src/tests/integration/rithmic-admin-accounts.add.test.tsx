import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicAdminAccounts, {
  type loader,
} from '~/routes/admin+/execution-providers+/rithmic+/admins+/_route';
import AddRithmicAdminAccount, {
  action,
} from '~/routes/admin+/execution-providers+/rithmic+/admins+/add';
import { createAdminAccount } from '~/services/rithmic/admin-accounts.server';
import type { ProviderAdminAccount, System } from '~/types/providers';

vi.mock('~/services/rithmic/admin-accounts.server', () => ({
  createAdminAccount: vi.fn(),
}));

const mockAdminAccounts: (ProviderAdminAccount & { systemName: System['name'] })[] = [];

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
          loader(): Awaited<ReturnType<typeof loader>> {
            return { adminAccounts: mockAdminAccounts, systemOptions: mockSystemOptions };
          },
          children: [
            {
              path: '/admin/execution-providers/rithmic/admins/add',
              Component: AddRithmicAdminAccount,
              action,
            },
          ],
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/admins/add']} />);

  const systemNameSelect = await screen.findByRole('combobox');
  const fcmIdInput = await screen.findByLabelText('FCM ID');
  const ibIdInput = await screen.findByLabelText('IB ID');
  const userIdInput = await screen.findByLabelText('User ID');
  const passwordInput = await screen.findByLabelText('Password');
  const descriptionInput = await screen.findByLabelText('Description (Optional)');
  const addAdminButton = await screen.findByTestId('add-rithmic-admin-account-button');
  const cancelButton = await screen.findByText('Cancel');

  return {
    systemNameSelect,
    fcmIdInput,
    ibIdInput,
    userIdInput,
    passwordInput,
    descriptionInput,
    addAdminButton,
    cancelButton,
  };
};

// TODO: Add a test case for an error scenario after the error boundary is implemented
describe('Add Rithmic Admin Accounts Route Component', () => {
  it('should validate all fields', async () => {
    const { addAdminButton } = await setupTest();

    await userEvent.click(addAdminButton);

    await screen.findByText('System is required');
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

    const addSystemLink = await screen.findByTestId('add-admin-link');
    await userEvent.click(addSystemLink);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await userEvent.click(cancelButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('should handle a successful rithmic admin account creation', async () => {
    (createAdminAccount as Mock).mockResolvedValue(undefined);

    const {
      systemNameSelect,
      fcmIdInput,
      ibIdInput,
      userIdInput,
      passwordInput,
      descriptionInput,
      addAdminButton,
    } = await setupTest();

    await userEvent.click(systemNameSelect);
    await userEvent.click(
      await screen.findByText(mockSystemOptions[0].label, { selector: 'span' })
    );
    await userEvent.type(fcmIdInput, 'Mock FCM');
    await userEvent.type(ibIdInput, 'Mock IB');
    await userEvent.type(userIdInput, 'test-user');
    await userEvent.type(passwordInput, 'password');
    await userEvent.type(descriptionInput, 'Mock Admin Account');

    await userEvent.click(addAdminButton);

    expect(createAdminAccount).toHaveBeenCalledWith(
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
  it('should handle errors during system creation', async () => {
    (createAdminAccount as Mock).mockImplementationOnce(() => {
      const error = new AxiosError('Unprocessable data');
      error.response = {
        status: 422,
      } as AxiosError['response'];
      return Promise.reject(error);
    });

    const {
      systemNameSelect,
      fcmIdInput,
      ibIdInput,
      userIdInput,
      passwordInput,
      descriptionInput,
      addAdminButton,
    } = await setupTest();

    await userEvent.click(systemNameSelect);
    await userEvent.click(
      await screen.findByText(mockSystemOptions[0].label, { selector: 'span' })
    );
    await userEvent.type(fcmIdInput, 'Mock FCM');
    await userEvent.type(ibIdInput, 'Mock IB');
    await userEvent.type(userIdInput, 'test-user');
    await userEvent.type(passwordInput, 'password');
    await userEvent.type(descriptionInput, 'Mock Admin Account');

    await userEvent.click(addAdminButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
