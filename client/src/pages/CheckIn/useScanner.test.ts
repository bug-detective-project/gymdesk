import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useScanner } from './useScanner.ts';

describe('the key tag reader', () => {
  it('reads a tag typed fast and ended with Enter', async () => {
    const onScan = vi.fn();
    renderHook(() => useScanner(onScan));
    await userEvent.setup().keyboard('TG-204817{Enter}');
    expect(onScan).toHaveBeenCalledWith('TG-204817');
    expect(onScan).toHaveBeenCalledTimes(1);
  });

  it('ignores typing inside a text field', async () => {
    const onScan = vi.fn();
    const input = document.createElement('input');
    document.body.append(input);
    renderHook(() => useScanner(onScan));
    input.focus();
    await userEvent.setup().keyboard('TG-204817{Enter}');
    expect(onScan).not.toHaveBeenCalled();
    input.remove();
  });

  it('ignores an Enter with nothing before it and keys typed slowly', async () => {
    const onScan = vi.fn();
    renderHook(() => useScanner(onScan));
    const user = userEvent.setup({ delay: 150 });
    await user.keyboard('{Enter}');
    await user.keyboard('TG{Enter}');
    expect(onScan).not.toHaveBeenCalled();
  });

  it('calls the newest callback after a re-render', async () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ onScan }) => useScanner(onScan), { initialProps: { onScan: first } });
    rerender({ onScan: second });
    await userEvent.setup().keyboard('TG-300002{Enter}');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('TG-300002');
  });
});
