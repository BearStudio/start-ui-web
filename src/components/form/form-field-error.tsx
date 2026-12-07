import { AlertCircleIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { use } from 'react';
import type {
  ControllerProps,
  FieldError,
  FieldErrors,
  FieldPath,
  FieldValues,
} from 'react-hook-form';
import { get, useFormState } from 'react-hook-form';

import { cn } from '@/lib/tailwind/utils';

import { useFormFieldUnsafe } from '@/components/form/form-field';

import type { FormFieldControllerContextValue } from './form-field-controller/context';
import { FormFieldControllerContext } from './form-field-controller/context';

type FormFieldErrorProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<ComponentProps<'div'>, 'children'> & {
  children?: (params: { error?: FieldError }) => ReactNode;
} & (
    | Required<Pick<ControllerProps<TFieldValues, TName>, 'control' | 'name'>>
    | { control?: never; name?: never }
  );

export const FormFieldError = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  className,
  children,

  ...props
}: FormFieldErrorProps<TFieldValues, TName>) => {
  const fieldCtx = useFormFieldUnsafe();

  const controllerCtx =
    use<FormFieldControllerContextValue<TFieldValues> | null>(
      // SAFETY: the context value is created by FormFieldController with the
      // field values of the form
      FormFieldControllerContext as ExplicitAny
    );

  const { errors } = useFormState<TFieldValues>();
  const control = 'control' in props ? props.control : null;
  const name = 'name' in props ? props.name : null;
  const controlled = !!(control && name);

  if (!controlled && !controllerCtx) {
    throw new Error(
      'Missing <FormFieldController /> parent component or "control" and "name" props on <FormFieldError />'
    );
  }

  const error = controlled
    ? get<FieldErrors<TFieldValues>, FieldError | undefined>(errors, name)
    : controllerCtx?.fieldState.error;

  const errorMessage = error?.root?.message ?? error?.message;

  if (!errorMessage) {
    return null;
  }

  if (controllerCtx?.displayError === false) {
    return null;
  }

  if (children) {
    return children({ error });
  }

  const {
    control: _,
    name: __,
    ...rest
  } = 'control' in props
    ? props
    : { ...props, control: undefined, name: undefined };

  return (
    <div
      id={fieldCtx?.errorId}
      className={cn(
        'flex animate-in gap-1 text-sm text-negative-600 slide-in-from-top-1 dark:text-negative-400',
        className
      )}
      role="alert"
      {...rest}
    >
      <AlertCircleIcon size="1em" className="my-0.5 flex-none" />
      {errorMessage}
    </div>
  );
};
