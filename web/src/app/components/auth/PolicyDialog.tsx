import * as React from 'react';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '~/components/ui/dialog';
import { Icon } from '~/components/ui/icon';
import { POLICIES_CONTENT } from '~/constants/policies';

type PolicyType = 'privacy' | 'cookies' | 'terms';

export function PolicyDialog({
  type,
  open,
  onAccept,
  onCancel,
}: {
  type: PolicyType;
  open: boolean;
  onAccept: () => void;
  onCancel: () => void;
}) {
  const { title, icon, content } = POLICIES_CONTENT[type];

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onCancel() : null)}>
      <DialogContent className="max-h-[80vh] overflow-y-auto px-15 py-8 md:max-w-[800px]">
        <DialogHeader className="mb-8 sm:text-center">
          <DialogTitle className="flex items-center justify-center gap-2 font-medium text-[52px] text-general">
            <Icon name={icon} size={45} />
            <span>{title}</span>
          </DialogTitle>
        </DialogHeader>
        {content}
        <DialogFooter className="flex gap-2 sm:flex-col sm:justify-center">
          <div className="flex justify-center gap-4">
            <Button variant="outline" type="button" onClick={onCancel}>
              Return
            </Button>
            <Button type="button" onClick={onAccept}>
              Accept
            </Button>
          </div>
          <p className="flex justify-center text-general text-primary text-xs">
            *You’ll have to read all the Privacy Policies to accept them
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
