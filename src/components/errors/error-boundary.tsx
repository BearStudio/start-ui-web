import { CheckIcon, CircleAlertIcon, CopyIcon } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import type { FallbackProps } from 'react-error-boundary';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useClipboard } from '@/hooks/use-clipboard';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  ResponsiveDrawer,
  ResponsiveDrawerBody,
  ResponsiveDrawerContent,
  ResponsiveDrawerDescription,
  ResponsiveDrawerFooter,
  ResponsiveDrawerHeader,
  ResponsiveDrawerTitle,
  ResponsiveDrawerTrigger,
} from '@/components/ui/responsive-drawer';

const zErrorWithMessage = z.object({ message: z.string() });

const ErrorFallback = (props: FallbackProps) => {
  const { t } = useTranslation(['common', 'components']);
  const [open, setOpen] = useState(false);

  const { copyToClipboard, isCopied } = useClipboard();

  const parsedError = zErrorWithMessage.safeParse(props.error);
  const errorMessage = parsedError.success ? parsedError.data.message : null;

  return (
    <ResponsiveDrawer open={open} onOpenChange={setOpen}>
      <Alert
        variant="destructive"
        onClick={() => setOpen(true)}
        className="@container cursor-pointer"
      >
        <CircleAlertIcon className="size-4 @max-2xs:absolute @max-2xs:top-1/2 @max-2xs:left-1/2 @max-2xs:-translate-x-1/2 @max-2xs:-translate-y-1/2!" />
        <AlertTitle>
          <div className="flex flex-wrap items-center gap-2 @max-2xs:opacity-0">
            <span className="line-clamp-1 flex-1">
              {t('components:errorBoundary.title')}
            </span>
            <ResponsiveDrawerTrigger
              render={<Button variant="secondary" size="xs" />}
            >
              {t('components:errorBoundary.details')}
            </ResponsiveDrawerTrigger>
          </div>
        </AlertTitle>
        <AlertDescription className="@max-2xs:hidden">
          <code className="line-clamp-1 font-mono text-xs">{errorMessage}</code>
        </AlertDescription>
      </Alert>
      <ResponsiveDrawerContent>
        <ResponsiveDrawerHeader>
          <ResponsiveDrawerTitle>
            {t('components:errorBoundary.title')}
          </ResponsiveDrawerTitle>
          <ResponsiveDrawerDescription>
            {t('components:errorBoundary.description')}
          </ResponsiveDrawerDescription>
        </ResponsiveDrawerHeader>
        <ResponsiveDrawerBody>
          <pre className="w-full rounded-md bg-muted p-4 font-mono text-xs break-words whitespace-pre-wrap text-muted-foreground">
            {errorMessage || t('components:errorBoundary.unknown')}
          </pre>
        </ResponsiveDrawerBody>
        <ResponsiveDrawerFooter>
          <Button
            variant="secondary"
            onClick={() =>
              copyToClipboard(
                errorMessage || t('components:errorBoundary.unknown')
              )
            }
          >
            {isCopied ? <CheckIcon /> : <CopyIcon />}
            {isCopied
              ? t('components:errorBoundary.copied')
              : t('components:errorBoundary.copyError')}
          </Button>
        </ResponsiveDrawerFooter>
      </ResponsiveDrawerContent>
    </ResponsiveDrawer>
  );
};

export const ErrorBoundary = (props: PropsWithChildren<unknown>) => (
  <ReactErrorBoundary FallbackComponent={ErrorFallback} {...props} />
);
