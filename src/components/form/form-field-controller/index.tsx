import { useMemo } from 'react';
import type { ControllerProps, FieldPath, FieldValues } from 'react-hook-form';
import { Controller } from 'react-hook-form';

import type { FieldComponentProps, FieldType } from '@/components/form/_fields';
import { fieldComponents } from '@/components/form/_fields';

import type { NonGenericFormFieldControllerContextValue } from './context';
import { FormFieldControllerContext } from './context';

export const FormFieldController = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues extends FieldValues = TFieldValues,
>(
  props: (
    | { [K in FieldType]: { type: K } & FieldComponentProps<K> }[FieldType]
    | {
        type: 'custom';
        render: ControllerProps<
          TFieldValues,
          TName,
          TTransformedValues
        >['render'];
      }
  ) &
    Omit<ControllerProps<TFieldValues, TName, TTransformedValues>, 'render'> & {
      displayError?: boolean;
    }
) => {
  const {
    name,
    control,
    defaultValue,
    rules,
    shouldUnregister,
    displayError = true,
    type,
    ...fieldProps
  } = props;

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      disabled={fieldProps.disabled}
      rules={rules}
      shouldUnregister={shouldUnregister}
      render={(renderProps) => (
        <FormFieldControllerRender
          {...renderProps}
          type={type}
          displayError={displayError}
          fieldProps={fieldProps}
          customRender={type === 'custom' ? props.render : undefined}
        />
      )}
    />
  );
};

const FormFieldControllerRender = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  formState,
  type,
  displayError,
  fieldProps,
  customRender,
}: Parameters<ControllerProps<TFieldValues, TName>['render']>[0] & {
  type: FieldType | 'custom';
  displayError: boolean;
  fieldProps: FieldComponentProps<ExplicitAny>;
  customRender?: ControllerProps<TFieldValues, TName>['render'];
}) => {
  const contextValue = useMemo(
    () => ({ type, displayError, field, fieldState }),
    [type, displayError, field, fieldState]
  );

  const fieldContent = useMemo(() => {
    if (type === 'custom')
      return customRender?.({ field, fieldState, formState });
    const Field = fieldComponents[type];

    return <Field {...fieldProps} />;
  }, [type, customRender, field, fieldState, formState, fieldProps]);

  return (
    <FormFieldControllerContext
      // SAFETY: the context only drops the generics of the field values
      value={contextValue as NonGenericFormFieldControllerContextValue}
    >
      {fieldContent}
    </FormFieldControllerContext>
  );
};
