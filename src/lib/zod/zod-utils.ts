import { t } from 'i18next';
import { z } from 'zod';

const emptyStringAsNull = (input: string) =>
  // SAFETY: typed as a string for React Hook Form inference, the next schema
  // of the pipe rejects or accepts the null value
  input.trim() === '' ? (null as never) : input.trim();

const emptyStringAsUndefined = (input: string) =>
  // SAFETY: typed as a string for React Hook Form inference, the next schema
  // of the pipe rejects or accepts the undefined value
  input.trim() === '' ? (undefined as never) : input.trim();

export const zu = {
  fieldText: {
    required: (
      params: Parameters<typeof z.string>[0] = t('common:errors.required')
    ) => z.string(params).transform(emptyStringAsNull).pipe(z.string(params)),
    nullable: (
      params: Parameters<typeof z.string>[0] = t('common:errors.required')
    ) =>
      z
        .string(params)
        .transform(emptyStringAsNull)
        .nullable()
        .pipe(z.string(params).nullable()),
    nullish: (
      params: Parameters<typeof z.string>[0] = t('common:errors.required')
    ) =>
      z
        .string(params)
        .transform(emptyStringAsNull)
        .nullish()
        .pipe(z.string(params).nullish()),
    optional: (
      params: Parameters<typeof z.string>[0] = t('common:errors.required')
    ) =>
      z
        .string(params)
        .transform(emptyStringAsUndefined)
        .optional()
        .pipe(z.string(params).optional()),
  },
};
