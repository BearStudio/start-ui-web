import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useFormField } from '@/components/form/form-field';
import { FormFieldContainer } from '@/components/form/form-field-container';
import { useFormFieldController } from '@/components/form/form-field-controller/context';
import { FormFieldError } from '@/components/form/form-field-error';
import type { FieldProps } from '@/components/form/types';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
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

export const FieldComboboxMultiple = <TItem extends Item>(
  props: FieldProps<
    {
      containerProps?: ComponentProps<typeof FormFieldContainer>;
      inputProps?: ComponentProps<typeof ComboboxChipsInput>;
    } & Omit<
      ComboboxProps<TItem, true>,
      | 'items'
      | 'value'
      | 'multiple'
      | 'defaultValue'
      | 'children'
      | 'onValueChange'
    > & {
        items: TItem[];
        showClear?: boolean;
        children?: (item: TItem) => ReactElement;
        emptyContent?: ReactNode;
        onValueChange?: (
          value: TItem['value'][],
          eventDetails: ComboboxChangeEventDetails
        ) => void;
      } & Pick<ComponentProps<typeof ComboboxChipsInput>, 'placeholder'>
  >
) => {
  const anchor = useComboboxAnchor();

  const {
    containerProps,
    inputProps,
    items,
    children,
    showClear = true,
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
        multiple
        items={items}
        disabled={field.disabled}
        value={items?.filter((item) => field.value?.includes(item.value)) ?? []}
        isItemEqualToValue={(item, selectedValue) =>
          item.value === selectedValue.value
        }
        itemToStringLabel={(item) => item.label?.toString() ?? ''}
        itemToStringValue={(item) => item.value}
        onValueChange={(selectedItems, event) => {
          const values = selectedItems?.map((item) => item.value) ?? [];
          field.onChange(values, event);
          rest.onValueChange?.(values, event);
        }}
        inputRef={field.ref}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(selectedItems: TItem[]) => (
              <>
                {selectedItems?.map((item) => (
                  <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={ctx.id}
                  onBlur={handleFieldBlur}
                  aria-invalid={fieldState.invalid ? true : undefined}
                  aria-describedby={ctx.describedBy(fieldState.invalid)}
                  placeholder={placeholder}
                  {...inputProps}
                />
                {!!showClear && <ComboboxClear />}
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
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
