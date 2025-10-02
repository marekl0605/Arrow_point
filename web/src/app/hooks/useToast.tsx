import * as React from 'react';
import type { ToastMessage } from 'remix-toast';
import { toast as notify } from 'sonner';

const useToast = (toast?: ToastMessage) => {
  React.useEffect(() => {
    if (toast) {
      notify[toast.type](toast.message, { description: toast.description });
    }
  }, [toast]);
};

export { useToast };
