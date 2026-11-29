/** The two letters that stand for a member: the first of the first name and of the family name. */
export function initials(firstName: string, lastName: string): string {
  const family = lastName.trim().split(/\s+/).at(-1) ?? '';
  return `${firstName.trim().charAt(0)}${family.charAt(0)}`.toUpperCase();
}
