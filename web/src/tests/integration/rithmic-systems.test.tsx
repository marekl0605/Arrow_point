import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { createRoutesStub } from 'react-router';
import type { Mock } from 'vitest';
import AdminLayout from '~/routes/admin+/_layout';
import RithmicSystems, {
  action,
  type loader,
} from '~/routes/admin+/execution-providers+/rithmic+/systems+/_route';
import { deleteSystem } from '~/services/rithmic/systems.server';
import type { System } from '~/types/providers';

vi.mock('~/services/rithmic/systems.server', () => ({
  deleteSystem: vi.fn(),
}));

const mockData: System[] = [
  {
    id: 1,
    name: 'Rithmic 01',
    uri: 'wss//protocol.rithmic.com/443',
    description: 'mock system',
  },
  {
    id: 2,
    name: 'Rithmic 01',
    uri: 'wss//protocol.rithmic.com/443',
    description: null,
  },
];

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
          path: '/admin/execution-providers/rithmic/systems',
          Component: RithmicSystems,
          loader(): Awaited<ReturnType<typeof loader>> {
            return { systems: mockData };
          },
          action,
        },
      ],
    },
  ]);
  render(<Stub initialEntries={['/admin/execution-providers/rithmic/systems']} />);
};

// TODO: Add a test case for an error scenario after the error boundary is implemented

describe('Rithmic Systems Route Component', () => {
  beforeEach(() => {
    setupTest();
  });

  it('should display rithmic systems information correctly', async () => {
    // Verify table
    expect(await screen.findAllByRole('columnheader')).toHaveLength(4);
    expect(await screen.findByText('Name')).toBeInTheDocument();
    expect(await screen.findByText('Description')).toBeInTheDocument();
    expect(await screen.findByText('URI')).toBeInTheDocument();
    expect(await screen.findByText('Actions')).toBeInTheDocument();
    expect(await screen.findAllByRole('row')).toHaveLength(3);
    expect(await screen.findByText('1-2 of 2'));

    // Verify data
    expect(await screen.findAllByText('Rithmic 01')).toHaveLength(2);
    expect(await screen.findByText('--')).toBeInTheDocument();
    expect(await screen.findByText('mock system')).toBeInTheDocument();
    expect(await screen.findAllByText('wss//protocol.rithmic.com/443')).toHaveLength(2);
    expect(await screen.findAllByText('edit_document')).toHaveLength(2);
    expect(await screen.findAllByText('delete')).toHaveLength(2);
  });

  it('should handle a successful rithmic system deletion', async () => {
    (deleteSystem as Mock).mockResolvedValue(undefined);

    const deleteButtons = await screen.findAllByText('delete');

    await userEvent.click(deleteButtons[0]);

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(await screen.findByText('System will be permanently deleted'));

    await userEvent.click(await screen.findByText('CONFIRM'));

    expect(deleteSystem).toHaveBeenCalledWith({ id: 1 }, expect.anything());

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  // TODO: Update this test case once the error handling strategy is finalized
  it('should handle an error during rithmic system deletion', async () => {
    (deleteSystem as Mock).mockImplementationOnce(() => {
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
