import { createContext, use } from 'react';
import type {
  ControllerFieldState,
  ControllerRenderProps,
  FieldValues,
} from 'react-hook-form';

import type { FieldType } from '@/components/form/_fields';

export type NonGenericFormFieldControllerContextValue =
  FormFieldControllerContextValue<FieldValues>;

export interface FormFieldControllerContextValue<
  TFieldValues extends FieldValues = FieldValues,
> {
  type: FieldType;
  field: ControllerRenderProps<TFieldValues>;
  fieldState: ControllerFieldState;
  displayError?: boolean;
}

export const FormFieldControllerContext =
  createContext<FormFieldControllerContextValue | null>(null);

export const useFormFieldController = () => {
  const context = use(FormFieldControllerContext);

  if (!context)
    throw new Error(
      'useFormFieldController must be used within a <FormFieldController />'
    );

  return context;
};
