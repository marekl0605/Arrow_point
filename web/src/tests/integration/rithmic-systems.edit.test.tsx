import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicSystems, {
  type loader as systemsLoader,
} from '~/routes/admin+/execution-providers+/rithmic+/systems+/_route';
import EditRithmicSystem, {
  action,
  type loader,
} from '~/routes/admin+/execution-providers+/rithmic+/systems+/edit';
import { updateSystem } from '~/services/rithmic/systems.server';
import type { System } from '~/types/providers';

vi.mock('~/services/rithmic/systems.server', () => ({
  updateSystem: vi.fn(),
}));

const mockData: System[] = [
  {
    id: 1,
    name: 'Rithmic 01',
    uri: 'wss//protocol.rithmic.com/443',
    description: 'mock system',
  },
];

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
          loader(): Awaited<ReturnType<typeof systemsLoader>> {
            return { systems: mockData };
          },
          children: [
            {
              path: '/admin/execution-providers/rithmic/systems/edit',
              Component: EditRithmicSystem,
              loader(): Awaited<ReturnType<typeof loader>> {
                return { system: mockData[0] };
              },
              action,
            },
          ],
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/systems/edit?id=1']} />);

  const nameInput = await screen.findByLabelText('Name');
  const uriInput = await screen.findByLabelText('URI');
  const descriptionInput = await screen.findByLabelText('Description (Optional)');
  const editSystemButton = await screen.findByTestId('edit-rithmic-system-button');
  const cancelButton = await screen.findByText('Cancel');

  return {
    nameInput,
    uriInput,
    descriptionInput,
    editSystemButton,
    cancelButton,
  };
};

// TODO: Add a test case for an error scenario after the error boundary is implemented

describe('Edit Rithmic Systems Route Component', () => {
  it('should validate all fields', async () => {
    const { nameInput, uriInput, descriptionInput, editSystemButton } = await setupTest();

    expect(nameInput).toHaveValue(mockData[0].name);
    expect(uriInput).toHaveValue(mockData[0].uri);
    expect(descriptionInput).toHaveValue(mockData[0].description);

    await userEvent.clear(nameInput);
    await userEvent.clear(uriInput);
    await userEvent.clear(descriptionInput);

    await userEvent.click(editSystemButton);

    await screen.findByText('Name is required');
    await screen.findByText('URI is required');
  });

  it('should navigate between routes', async () => {
    const { cancelButton } = await setupTest();

    const closeButton = await screen.findByText('Close');
    await userEvent.click(closeButton);

    expect(screen.queryAllByRole('dialog')).toHaveLength(0);

    const editButton = await screen.findByText('edit_document');
    await userEvent.click(editButton);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await userEvent.click(cancelButton);

    expect(screen.queryAllByRole('dialog')).not.toHaveLength(0);
  });

  it('should handle a successful rithmic system update', async () => {
    (updateSystem as Mock).mockResolvedValue(undefined);

    const { nameInput, uriInput, descriptionInput, editSystemButton } = await setupTest();

    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'New Rithmic');
    await userEvent.clear(uriInput);
    await userEvent.type(uriInput, 'wss//protocol.rithmic.com/123');
    await userEvent.clear(descriptionInput);
    await userEvent.type(descriptionInput, 'New System');

    await userEvent.click(editSystemButton);

    expect(updateSystem).toHaveBeenCalledWith(
      1,
      { name: 'New Rithmic', uri: 'wss//protocol.rithmic.com/123', description: 'New System' },
      expect.anything()
    );

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  // TODO: Update this test case once the error handling strategy is finalized
  it('should handle errors during system creation', async () => {
    (updateSystem as Mock).mockImplementationOnce(() => {
      const error = new AxiosError('Unprocessable data');
      error.response = {
        status: 422,
      } as AxiosError['response'];
      return Promise.reject(error);
    });

    const { editSystemButton } = await setupTest();

    await userEvent.click(editSystemButton);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
