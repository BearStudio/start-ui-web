import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useFormField } from '@/components/form/form-field';
import { FormFieldContainer } from '@/components/form/form-field-container';
import { useFormFieldController } from '@/components/form/form-field-controller/context';
import { FormFieldError } from '@/components/form/form-field-error';
import type { FieldProps } from '@/components/form/types';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import type {
  ComboboxChangeEventDetails,
  ComboboxProps,
} from '@/components/ui/combobox';

interface Item {
  label: string;
  value: ExplicitAny;
  disabled?: boolean;
}

export const FieldCombobox = <TItem extends Item>(
  props: FieldProps<
    {
      containerProps?: ComponentProps<typeof FormFieldContainer>;
      inputProps?: ComponentProps<typeof ComboboxInput>;
    } & Omit<
      ComboboxProps<TItem>,
      | 'items'
      | 'value'
      | 'multiple'
      | 'defaultValue'
      | 'children'
      | 'onValueChange'
    > & {
        items: TItem[];
        emptyContent?: ReactNode;
        children?: (item: TItem) => ReactElement;
        onValueChange?: (
          value: TItem['value'] | null,
          eventDetails: ComboboxChangeEventDetails
        ) => void;
      } & Pick<
        ComponentProps<typeof ComboboxInput>,
        'placeholder' | 'showClear'
      >
  >
) => {
  const {
    containerProps,
    inputProps,
    children,
    items,
    showClear,
    placeholder,
    emptyContent,
    ...rest
  } = props;

  const { t } = useTranslation(['components']);
  const ctx = useFormField();
  const { field, fieldState } = useFormFieldController();
  const { onBlur: handleFieldBlur } = field;

  return (
    <FormFieldContainer {...containerProps}>
      <Combobox
        {...rest}
        items={items}
        disabled={field.disabled}
        value={items.find((item) => item.value === field.value) ?? null}
        isItemEqualToValue={(item, selectedValue) =>
          item.value === selectedValue.value
        }
        itemToStringLabel={(item) => item.label?.toString() ?? ''}
        itemToStringValue={(item) => item.value}
        onValueChange={(item, event) => {
          field.onChange(item?.value ?? null, event);
          rest.onValueChange?.(item?.value ?? null, event);
        }}
        inputRef={field.ref}
      >
        <ComboboxInput
          {...inputProps}
          disabled={field.disabled}
          onBlur={handleFieldBlur}
          placeholder={placeholder}
          id={ctx.id}
          aria-invalid={fieldState.invalid ? true : undefined}
          aria-describedby={ctx.describedBy(fieldState.invalid)}
          showClear={showClear}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {emptyContent ?? t('components:combobox.noItemsFound')}
          </ComboboxEmpty>
          {children ? (
            <ComboboxList>{children}</ComboboxList>
          ) : (
            <ComboboxList>
              {(item: TItem) => (
                <ComboboxItem
                  value={item}
                  key={item.value}
                  disabled={item.disabled}
                >
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          )}
        </ComboboxContent>
      </Combobox>
      <FormFieldError />
    </FormFieldContainer>
  );
};
