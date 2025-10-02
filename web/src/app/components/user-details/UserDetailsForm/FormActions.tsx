import { Button } from '~/components/ui/button';
import { StatusButton } from '~/components/ui/status-button';
import { FormStatusOptions } from '~/routes/admin+/$userId+/_route';

interface FormActionsProps {
  formStatus: FormStatusOptions;
  formValid: boolean;
  isEditing: boolean;
  onCancel: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isAdmin?: boolean;
  onAdminApply?: () => void;
}

const FormActions: React.FC<FormActionsProps> = ({
  formStatus,
  formValid,
  onCancel,
  isAdmin = false,
  onAdminApply,
}) => (
  <div className="mt-2 flex items-center justify-end gap-3">
    <Button
      className="w-28 font-bold"
      variant="outline"
      type="button"
      onClick={onCancel}
      disabled={formStatus === FormStatusOptions.PENDING}
      aria-label="Cancel form edits"
    >
      Cancel
    </Button>
    {isAdmin ? (
      <StatusButton
        className="w-28 font-bold"
        status={formStatus}
        disabled={!formValid || formStatus === FormStatusOptions.PENDING}
        type="button"
        aria-label="Apply form changes"
        onClick={onAdminApply}
      >
        Apply
      </StatusButton>
    ) : (
      <StatusButton
        className="w-28 font-bold"
        status={formStatus}
        disabled={!formValid || formStatus === FormStatusOptions.PENDING}
        type="submit"
        aria-label="Apply form changes"
      >
        Apply
      </StatusButton>
    )}
  </div>
);

export default FormActions;
