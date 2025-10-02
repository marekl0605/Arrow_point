import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicSystems, {
  type loader,
} from '~/routes/admin+/execution-providers+/rithmic+/systems+/_route';
import AddRithmicSystem, {
  action,
} from '~/routes/admin+/execution-providers+/rithmic+/systems+/add';
import { createSystem } from '~/services/rithmic/systems.server';
import type { System } from '~/types/providers';

vi.mock('~/services/rithmic/systems.server', () => ({
  createSystem: vi.fn(),
}));

const mockData: System[] = [];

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
          path: '/admin/execution-providers/rithmic/systems',
          Component: RithmicSystems,
          loader(): Awaited<ReturnType<typeof loader>> {
            return { systems: mockData };
          },
          children: [
            {
              path: '/admin/execution-providers/rithmic/systems/add',
              Component: AddRithmicSystem,
              action,
            },
          ],
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/systems/add']} />);

  const nameInput = await screen.findByLabelText('Name');
  const uriInput = await screen.findByLabelText('URI');
  const descriptionInput = await screen.findByLabelText('Description (Optional)');
  const addSystemButton = await screen.findByTestId('add-rithmic-system-button');
  const cancelButton = await screen.findByText('Cancel');

  return {
    nameInput,
    uriInput,
    descriptionInput,
    addSystemButton,
    cancelButton,
  };
};

// TODO: Add a test case for an error scenario after the error boundary is implemented

describe('Add Rithmic Systems Route Component', () => {
  it('should validate all fields', async () => {
    const { addSystemButton } = await setupTest();

    await userEvent.click(addSystemButton);

    await screen.findByText('Name is required');
    await screen.findByText('URI is required');
  });

  it('should navigate between routes', async () => {
    const { cancelButton } = await setupTest();

    const closeButton = await screen.findByText('Close');
    await userEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const addSystemLink = await screen.findByTestId('add-system-link');
    await userEvent.click(addSystemLink);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await userEvent.click(cancelButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('should handle a successful rithmic system creation', async () => {
    (createSystem as Mock).mockResolvedValue(undefined);

    const { nameInput, uriInput, descriptionInput, addSystemButton } = await setupTest();

    await userEvent.type(nameInput, 'Rithmic 01');
    await userEvent.type(uriInput, 'wss//protocol.rithmic.com/443');
    await userEvent.type(descriptionInput, 'Mock System');

    await userEvent.click(addSystemButton);

    expect(createSystem).toHaveBeenCalledWith(
      { name: 'Rithmic 01', uri: 'wss//protocol.rithmic.com/443', description: 'Mock System' },
      expect.anything()
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // TODO: Update this test case once the error handling strategy is finalized
  it('should handle errors during system creation', async () => {
    (createSystem as Mock).mockImplementationOnce(() => {
      const error = new AxiosError('Unprocessable data');
      error.response = {
        status: 422,
      } as AxiosError['response'];
      return Promise.reject(error);
    });

    const { nameInput, uriInput, descriptionInput, addSystemButton } = await setupTest();

    await userEvent.type(nameInput, 'Rithmic 01');
    await userEvent.type(uriInput, 'wss//protocol.rithmic.com/443');
    await userEvent.type(descriptionInput, 'Mock System');

    await userEvent.click(addSystemButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
