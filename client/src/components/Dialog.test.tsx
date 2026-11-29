import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog.tsx';
import { Dialog } from './Dialog.tsx';

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Change plan</button>
      {open && (
        <Dialog title="Change plan" onClose={() => setOpen(false)}>
          <p>Pick the new plan.</p>
        </Dialog>
      )}
    </>
  );
}

describe('a dialog', () => {
  it('opens with its title and says what it is', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Change plan' }));
    expect(screen.getByRole('dialog', { name: 'Change plan' })).toBeInTheDocument();
    expect(screen.getByText('Pick the new plan.')).toBeInTheDocument();
  });

  it('closes with Escape and gives the focus back to the button that opened it', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const opener = screen.getByRole('button', { name: 'Change plan' });
    await user.click(opener);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('closes with its close button', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Change plan' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the focus inside while it is open', async () => {
    const user = userEvent.setup();
    render(
      <ConfirmDialog title="Archive the plan?" confirm="Archive plan" cancel="Keep selling it" onConfirm={() => undefined} onClose={() => undefined}>
        <p>An archived plan cannot be sold any more.</p>
      </ConfirmDialog>,
    );
    const close = screen.getByRole('button', { name: 'Close' });
    const archive = screen.getByRole('button', { name: 'Archive plan' });
    archive.focus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(archive).toHaveFocus();
  });

  it('a confirmation names both ways out and runs only the one chosen', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(
      <ConfirmDialog title="Archive the plan?" confirm="Archive plan" cancel="Keep selling it" onConfirm={onConfirm} onClose={onClose}>
        <p>An archived plan cannot be sold any more.</p>
      </ConfirmDialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Keep selling it' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Archive plan' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
