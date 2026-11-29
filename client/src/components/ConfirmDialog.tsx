import type { ReactNode } from 'react';
import { Dialog } from './Dialog.tsx';
import { Icon } from './Icon.tsx';
import type { IconName } from './Icon.tsx';

interface Props {
  title: string;
  /** What the button that goes ahead says: the action, never just "OK". */
  confirm: string;
  /** What the button that gives up says: what stays as it is. */
  cancel: string;
  icon?: IconName;
  /** A plain confirmation for something that only pauses or changes; the default is for what ends something. */
  tone?: 'danger' | 'primary';
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** Asks before something that archives, freezes or cancels, saying what happens next. */
export function ConfirmDialog({ title, confirm, cancel, icon, tone = 'danger', busy = false, onConfirm, onClose, children }: Props) {
  return (
    <Dialog
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            {cancel}
          </button>
          <button type="button" className={tone === 'danger' ? 'btn danger solid' : 'btn primary'} disabled={busy} onClick={onConfirm}>
            {icon && <Icon name={icon} />}
            {confirm}
          </button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
