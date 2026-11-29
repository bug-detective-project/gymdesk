import { initials } from './initials.ts';

/** A member has no photo in this system: the initials stand in for one. */
export function Avatar({ firstName, lastName, size }: { firstName: string; lastName: string; size?: 'lg' | 'xl' }) {
  return (
    <span className={size ? `avatar ${size}` : 'avatar'} aria-hidden="true">
      {initials(firstName, lastName)}
    </span>
  );
}
