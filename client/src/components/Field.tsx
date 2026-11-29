import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { Icon } from './Icon.tsx';

type Shared = { label: string; name: string; error?: string; hint?: string; wide?: boolean };
type InputField = Shared & { as?: 'input' } & InputHTMLAttributes<HTMLInputElement>;
type SelectField = Shared & { as: 'select'; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>;

/**
 * A labeled field with what goes under it: the error when there is one, the hint otherwise. The
 * message is tied to the control, so a screen reader reads it with the field.
 */
export function Field(props: InputField | SelectField) {
  const id = useId();
  const { label, error, hint, wide, as, ...control } = props;
  const message = error ?? hint;
  const described = { id, 'aria-describedby': message ? `${id}-message` : undefined, 'aria-invalid': error ? (true as const) : undefined };
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {as === 'select' ? <select {...(control as SelectHTMLAttributes<HTMLSelectElement>)} {...described} /> : <input {...(control as InputHTMLAttributes<HTMLInputElement>)} {...described} />}
      {error ? (
        <p className="error" id={`${id}-message`}>
          <Icon name="alert" />
          {error}
        </p>
      ) : (
        hint && (
          <p className="hint" id={`${id}-message`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
