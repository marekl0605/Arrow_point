import { createApiClient } from '~/services/api.server';
import { requireUserAuthToken } from '~/services/auth.server';
import { getAllUsers } from '~/services/users.server';
import type { Route } from './+types/auth.me';

export const loader = async ({ request }: Route.LoaderArgs) => {
  try {
    // Require authentication
    const _token = await requireUserAuthToken(request);

    // Create API client with the token
    const apiClient = await createApiClient(request);

    // For now, we'll use the first user as a placeholder
    // TODO: Implement proper user identification from JWT token
    const users = await getAllUsers(apiClient);

    if (users.length === 0) {
      throw new Response('No users found', { status: 404 });
    }

    // Use the first user for now
    // In a real implementation, you would decode the JWT token to get the user ID
    const user = users[0];

    return {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roleId: user.roleId,
      statusId: user.statusId,
    };
  } catch (_error) {
    // If authentication fails, return 401
    throw new Response('Unauthorized', { status: 401 });
  }
};
