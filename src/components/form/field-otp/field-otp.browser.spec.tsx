import type { FieldValues, SubmitHandler } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { page, render, setupUser } from '@/tests/utils';

import { FormField, FormFieldController, FormFieldLabel } from '..';
import { FormMocked } from '../form-test-utils';

describe('FieldOtp', () => {
  it('update value', async () => {
    const user = setupUser();
    const mockedSubmit = vi.fn<SubmitHandler<FieldValues>>();

    await render(
      <FormMocked
        schema={z.object({ code: z.string().min(6).max(6) })}
        useFormOptions={{ defaultValues: { code: '' } }}
        onSubmit={mockedSubmit}
      >
        {({ form }) => (
          <FormField>
            <FormFieldLabel>Code</FormFieldLabel>
            <FormFieldController
              type="otp"
              control={form.control}
              name="code"
              maxLength={6}
            />
          </FormField>
        )}
      </FormMocked>
    );

    const input = page.getByLabelText('Code');
    await user.click(input);
    // Add the code to the user clipboard
    await navigator.clipboard.writeText('000000');

    await user.paste();
    await user.click(page.getByRole('button', { name: 'Submit' }));
    expect(mockedSubmit).toHaveBeenCalledWith({ code: '000000' });
  });

  it('default value', async () => {
    const user = setupUser();
    const mockedSubmit = vi.fn<SubmitHandler<FieldValues>>();
    await render(
      <FormMocked
        schema={z.object({ code: z.string() })}
        useFormOptions={{
          defaultValues: {
            code: '000000',
          },
        }}
        onSubmit={mockedSubmit}
      >
        {({ form }) => (
          <FormField>
            <FormFieldLabel>Code</FormFieldLabel>
            <FormFieldController
              type="otp"
              control={form.control}
              name="code"
              maxLength={6}
            />
          </FormField>
        )}
      </FormMocked>
    );
    await user.click(page.getByRole('button', { name: 'Submit' }));
    expect(mockedSubmit).toHaveBeenCalledWith({ code: '000000' });
  });

  it('auto submit', async () => {
    const user = setupUser();
    const mockedSubmit = vi.fn<SubmitHandler<FieldValues>>();

    await render(
      <FormMocked
        schema={z.object({ code: z.string().min(6).max(6) })}
        useFormOptions={{ defaultValues: { code: '' } }}
        onSubmit={mockedSubmit}
      >
        {({ form }) => (
          <FormField>
            <FormFieldLabel>Code</FormFieldLabel>
            <FormFieldController
              type="otp"
              control={form.control}
              name="code"
              maxLength={6}
              autoSubmit
            />
          </FormField>
        )}
      </FormMocked>
    );
    const input = page.getByLabelText('Code');
    await user.click(input);
    // Add the code to the user clipboard
    await navigator.clipboard.writeText('000000');
    await user.paste();
    expect(mockedSubmit).toHaveBeenCalledWith({ code: '000000' });
  });

  it('disabled', async () => {
    const user = setupUser();
    const mockedSubmit = vi.fn<SubmitHandler<FieldValues>>();

    const screen = await render(
      <FormMocked
        schema={z.object({ code: z.string().min(6).max(6) })}
        useFormOptions={{ defaultValues: { code: '000000' } }}
        onSubmit={mockedSubmit}
      >
        {({ form }) => (
          <FormField>
            <FormFieldLabel>Code</FormFieldLabel>
            <FormFieldController
              type="otp"
              control={form.control}
              name="code"
              maxLength={6}
              disabled
            />
          </FormField>
        )}
      </FormMocked>
    );

    const input = page.getByLabelText('Code');
    await expect.element(input).toBeDisabled();
    // The clipboard API requires a focused document. Click the form's top-left
    // corner to focus it without touching the disabled input: do not rely on
    // a previous test having left the document focused.
    await user.click(page.elementLocator(screen.container), {
      position: { x: 0, y: 0 },
    });
    // Add the code to the user clipboard
    await navigator.clipboard.writeText('123456');
    await user.paste();

    await user.click(page.getByRole('button', { name: 'Submit' }));

    expect(mockedSubmit).toHaveBeenCalledWith({ code: undefined });
  });
});
