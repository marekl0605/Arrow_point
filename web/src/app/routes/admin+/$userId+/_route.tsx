import { getFormProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import * as React from 'react';
import { Form, redirect, useSubmit } from 'react-router';
import { dataWithError, dataWithSuccess, redirectWithError } from 'remix-toast';
import { toast } from 'sonner';
import { EditAdminConfirmationDialog } from '~/components/tables/EditAdminConfirmationDialog';
import { Card, CardContent } from '~/components/ui/card';
import { UserDetailsFields } from '~/components/user-details/UserDetailsForm/UserDetailsFields';
import { UserHeader } from '~/components/user-details/UserHeader';
import { UserTabs } from '~/components/user-details/UserTabs';
import { ADMIN_ROLES } from '~/constants/roles';
import { UpdateUserSchema } from '~/schemas/user';
import { createApiClient } from '~/services/api.server';
import { getUserById, updateUserById } from '~/services/users.server';
import type { User } from '~/types/user';
import type { Route } from './+types/_route';

export enum FormStatusOptions {
  IDLE = 'idle',
  PENDING = 'pending',
  EDITING = 'editing',
}

export const loader = async ({ request, params }: Route.LoaderArgs) => {
  const { userId } = params;

  if (!userId) {
    throw redirect('/admin/users');
  }

  const parsedUserId = Number.parseInt(userId, 10);
  if (Number.isNaN(parsedUserId)) {
    return redirectWithError('/admin/users', 'Invalid user ID');
  }

  try {
    const apiClient = await createApiClient(request);
    const userData = await getUserById({ id: parsedUserId }, apiClient);

    const isActive = userData.statusId === 20 ? 'Active' : 'Inactive';

    return { ...userData, isActive };
  } catch (error) {
    console.error('Loader error:', error);
    if (isAxiosError(error)) {
      switch (error.status) {
        case 404:
          return redirectWithError('/admin/users', 'User not found');
      }
    }
    return redirectWithError('/admin/users', 'Failed to load user data');
  }
};

export const action = async ({ request, params }: Route.ActionArgs) => {
  const { userId } = params;

  if (!userId) {
    throw redirect('/admin/users');
  }

  const parsedUserId = Number.parseInt(userId, 10);
  if (Number.isNaN(parsedUserId)) {
    return redirectWithError('/admin/users', 'Invalid user ID');
  }

  try {
    const apiClient = await createApiClient(request);
    const userData = await getUserById({ id: parsedUserId }, apiClient);

    const formData = await request.formData();
    const submission = parseWithZod(formData, { schema: UpdateUserSchema });

    if (submission.status !== 'success') {
      return dataWithError({ result: submission.reply() }, 'Invalid form data');
    }

    const isActiveValue = submission.value.isActive;
    let statusId: number;

    if (isActiveValue === 'Active') {
      statusId = 20;
    } else {
      statusId = 30;
    }

    const apiBody = {
      ...submission.value,
      passwordConfirmed: submission.value.password || userData.password,
      username: userData.username,
      roleId: userData.roleId,
      statusId: statusId || userData.statusId,
    };

    await updateUserById(parsedUserId, apiBody as unknown as User, apiClient);

    return dataWithSuccess(
      {},
      {
        message: 'Changes Applied Successfully',
        description: 'Your updates have been saved.',
      }
    );
  } catch (error) {
    console.error('Action error:', error);
    return dataWithError(
      {},
      {
        message: 'Error',
        description: 'Failed to update user',
      }
    );
  }
};

const UserDetailsPage: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const userData = loaderData;
  const isAdmin = ADMIN_ROLES.includes(userData.roleId);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [formStatus, setStatus] = React.useState(FormStatusOptions.IDLE);
  const formRef = React.useRef<HTMLFormElement>(null);
  const submit = useSubmit();

  const handleCancel = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    form.reset();
    setStatus(FormStatusOptions.IDLE);
  };

  const handleFieldInteraction = () => {
    setStatus(FormStatusOptions.EDITING);
  };

  const [form, fields] = useForm({
    id: 'update-user-details',
    defaultValue: userData,
    constraint: getZodConstraint(UpdateUserSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: UpdateUserSchema }),
    onSubmit: () => {
      setStatus(FormStatusOptions.IDLE);
    },
    shouldRevalidate: 'onSubmit',
  });

  // Show editing notification
  React.useEffect(() => {
    if (formStatus === FormStatusOptions.EDITING) {
      toast.info('You’re Currently in Edit Mode', {
        description: 'Click “Apply” to save your changes.',
      });
    }
  }, [formStatus]);

  // Only called for admins
  const handleAdminApply = () => {
    setShowConfirm(true);
  };

  // On confirm, submit the form programmatically (SPA-like)
  const handleConfirm = () => {
    setShowConfirm(false);
    if (formRef.current) {
      submit(new FormData(formRef.current), { method: 'PUT', action: '.' });
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col gap-5">
      <UserHeader userData={userData} />
      <Card>
        <CardContent className="p-0">
          <Form
            method="PUT"
            action="."
            autoComplete="off"
            className="flex h-fit w-full flex-col gap-4"
            {...getFormProps(form)}
            ref={formRef}
          >
            <UserDetailsFields
              fields={fields}
              formStatus={formStatus}
              formValid={form.valid}
              onCancel={handleCancel}
              isAdmin={isAdmin}
              onAdminApply={isAdmin ? handleAdminApply : undefined}
              onInteraction={handleFieldInteraction}
              userData={userData}
            />
          </Form>
        </CardContent>
      </Card>
      {!isAdmin && <UserTabs />}
      {/* Confirmation Modal for Admins */}
      <EditAdminConfirmationDialog
        open={showConfirm}
        setOpen={setShowConfirm}
        onConfirm={handleConfirm}
      />
    </div>
  );
};

export default UserDetailsPage;
