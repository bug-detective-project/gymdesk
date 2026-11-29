/** Text without case, accents and punctuation: "O'Brien" and "obrien" fold to the same thing. */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

interface Searchable {
  firstName?: string;
  lastName?: string;
  email?: string;
}

/** Whether every word of the search is in the member's name or e-mail. An empty search matches everyone. */
export function matches(member: Searchable, text: string): boolean {
  const words = text.split(/\s+/).map(fold).filter(Boolean);
  const places = [`${member.firstName ?? ''}${member.lastName ?? ''}`, member.email ?? ''].map(fold);
  return words.every((word) => places.some((place) => place.includes(word)));
}
