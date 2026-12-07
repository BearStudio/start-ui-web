import { afterEach, describe, expect, it, vi } from 'vitest';

import { page, render, setupUser } from '@/tests/utils';

import { SearchInput } from './search-input';

const DELAY = 10;

/** Record the onChange values, `nextChange()` resolves on the next call */
const recordChanges = () => {
  const values: string[] = [];
  let next = Promise.withResolvers<undefined>();

  return {
    values,
    handleChange: (value: string) => {
      values.push(value);
      next.resolve(undefined);
      next = Promise.withResolvers<undefined>();
    },
    nextChange: () => next.promise,
  };
};

describe(SearchInput, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should not call onChange on mount when controlled', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onChange = vi.fn<(value: string) => void>();
    await render(<SearchInput value="" onChange={onChange} delay={DELAY} />);

    expect(vi.getTimerCount()).toBeGreaterThan(0);
    vi.advanceTimersByTime(DELAY);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should not call onChange on mount when uncontrolled', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onChange = vi.fn<(value: string) => void>();
    await render(
      <SearchInput defaultValue="initial" onChange={onChange} delay={DELAY} />
    );

    expect(vi.getTimerCount()).toBeGreaterThan(0);
    vi.advanceTimersByTime(DELAY);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should call onChange once with the debounced value', async () => {
    // `expect.element` advances fake timers by its poll interval on each retry,
    // so the debounce must outlast the whole poll timeout to stay pending.
    const LONG_DELAY = 60_000;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const user = setupUser();
    const onChange = vi.fn<(value: string) => void>();
    await render(
      <SearchInput value="" onChange={onChange} delay={LONG_DELAY} />
    );

    const textbox = page.getByRole('textbox');
    await user.fill(textbox, 'abc');
    await expect.element(textbox).toHaveValue('abc');
    expect(onChange).not.toHaveBeenCalled();

    vi.runOnlyPendingTimers();
    expect(onChange).toHaveBeenCalledExactlyOnceWith('abc');
  });

  it('should call onChange when clearing after a debounced edit', async () => {
    const user = setupUser();
    const changes = recordChanges();
    await render(
      <SearchInput value="" onChange={changes.handleChange} delay={DELAY} />
    );

    const textbox = page.getByRole('textbox');
    const firstChange = changes.nextChange();
    await user.fill(textbox, 'abc');
    await firstChange;
    expect(changes.values).toStrictEqual(['abc']);

    const secondChange = changes.nextChange();
    await user.keyboard('{Escape}');
    await secondChange;
    expect(changes.values).toStrictEqual(['abc', '']);
  });

  it('should call onChange when the value is cleared', async () => {
    const user = setupUser();
    const changes = recordChanges();
    await render(
      <SearchInput value="abc" onChange={changes.handleChange} delay={DELAY} />
    );

    await user.click(page.getByRole('textbox'));
    const change = changes.nextChange();
    await user.keyboard('{Escape}');
    await change;

    expect(changes.values).toStrictEqual(['']);
  });
});
