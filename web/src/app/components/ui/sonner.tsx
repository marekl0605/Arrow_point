import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { Icon } from '~/components/ui/icon';

const Toaster = (props: ToasterProps) => {
  return (
    <Sonner
      className="group toaster"
      toastOptions={{
        classNames: {
          toast: 'border p-5 shadow-lg flex gap-1 rounded-2xl w-full max-w-96',
          title: 'text-base font-bold',
          description: 'text-xs text-toast',
          closeButton: 'absolute right-1.5 top-1.5 icon-xs size-3',
          icon: 'icon-base mt-0.5',
          content: 'flex flex-col gap-1',
          default: 'bg-toast-bg border-grey-border text-toast',
          error: 'bg-negative-dim! border-error! text-error!',
          warning: 'bg-warning-dim! border-warning! text-warning!',
          success: 'bg-positive-dim! border-positive! text-positive!',
          info: 'bg-support-dim! border-support! text-support!',
        },
        closeButton: true,
        unstyled: true,
      }}
      icons={{
        error: <Icon name="warning" />,
        warning: <Icon name="error" />,
        success: <Icon name="check_circle" />,
        info: <Icon name="info" />,
        close: <Icon name="close" />,
      }}
      {...props}
    />
  );
};

export { Toaster };
