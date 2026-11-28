import { describe, expect, it } from 'vitest';
import { MEMBERS } from '../test/mockApi.ts';
import { matches } from './search.ts';

const found = (text: string) => MEMBERS.filter((member) => matches(member, text)).map((member) => member.lastName);

describe('searching the members', () => {
  it('finds by name, e-mail and key tag', () => {
    expect(found('marcus')).toEqual(['Bell']);
    expect(found('hannah.kim@')).toEqual(['Kim']);
    expect(found('TG-204817')).toEqual(['Bell']);
    expect(found('204817')).toEqual(['Bell']);
  });

  it('finds Ángel typing "angel"', () => {
    expect(found('angel')).toEqual(['Ramírez']);
    expect(found('RAMIREZ')).toEqual(['Ramírez']);
  });

  it('finds O\'Brien typing "obrien"', () => {
    expect(found('obrien')).toEqual(['O\'Brien']);
    expect(found('o\'brien')).toEqual(['O\'Brien']);
  });

  it('finds de la Cruz typing "cruz"', () => {
    expect(found('cruz')).toEqual(['de la Cruz']);
    expect(found('sofia cruz')).toEqual(['de la Cruz']);
  });

  it('an empty search finds everyone, and nonsense finds nobody', () => {
    expect(found('  ')).toHaveLength(MEMBERS.length);
    expect(found('zzzz')).toEqual([]);
  });
});
