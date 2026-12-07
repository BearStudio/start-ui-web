import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import type {
  FieldValues,
  SubmitHandler,
  UseFormProps,
  UseFormReturn,
} from 'react-hook-form';
import { useForm } from 'react-hook-form';
import type { z, ZodType } from 'zod';

import { Form } from '@/components/form';

export const FormMocked = <T extends ZodType<FieldValues>>({
  children,
  schema,
  useFormOptions,
  onSubmit,
}: {
  children: (options: { form: UseFormReturn<z.infer<T>> }) => ReactNode;
  schema: T;
  useFormOptions?: UseFormProps<z.infer<T>>;
  onSubmit?: SubmitHandler<z.infer<T>>;
}) => {
  const form = useForm({
    mode: 'onBlur',
    // SAFETY: `T` is a zod object schema, which zodResolver cannot infer from
    // the generic
    resolver: zodResolver(schema as TODO),
    ...useFormOptions,
  });

  return (
    <Form
      {...form}
      onSubmit={onSubmit ? (values) => onSubmit(values) : undefined}
    >
      {children({ form })}
      <button type="submit">Submit</button>
    </Form>
  );
};
