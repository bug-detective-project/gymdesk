import { describe, expect, it } from 'vitest';
import { useApi } from '../test/api.js';

/** The names of the sample chain that sort differently in a C database: accents, particles, Ramos and Ramírez. */
const KNOWN = ['Álvarez', 'Bell', 'Castellanos', 'Collins', 'de la Cruz', 'Herrera', 'Kim', 'O\'Brien', 'Okafor', 'Ramírez', 'Ramos', 'van der Berg', 'Volkov'];
const PERSON = new Intl.Collator('en-US');

describe('the members are listed in the order a person files names', () => {
  const api = useApi({ database: true });

  it('by last name, with accents and particles in their place, on a database created with the C collation', async () => {
    const { body } = await api.get('/api/members?sort=name');
    expect(body.members.map((member) => member.lastName).filter((name) => KNOWN.includes(name))).toEqual(KNOWN);
  });

  it('every member, in both directions, as a person would sort last name then first name', async () => {
    const byPerson = (a, b) => PERSON.compare(a.lastName, b.lastName) || PERSON.compare(a.firstName, b.firstName);
    const up = (await api.get('/api/members?sort=name&dir=asc')).body.members;
    const down = (await api.get('/api/members?sort=name&dir=desc')).body.members;
    expect(up.map((member) => member.lastName)).toEqual([...up].sort(byPerson).map((member) => member.lastName));
    expect(down.map((member) => member.lastName)).toEqual([...up].sort(byPerson).reverse().map((member) => member.lastName));
  });
});
