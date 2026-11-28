import { describe, expect, it } from 'vitest';
import * as validators from './validators.js';
import { check, looksLikeEmail, memberConstraints, planConstraints } from './validators.js';

const member = { firstName: 'Jordan', lastName: 'Reyes', email: 'jordan.reyes@example.com', phone: '(720) 555-0119', birthday: '1998-04-17', homeLocationId: 1, planId: 2 };
const plan = { name: 'Weekend Monthly', kind: 'monthly', priceCents: 2900, description: 'Saturdays and Sundays only.' };

describe('what the forms accept', () => {
  it('accepts the member of the mocks', () => {
    expect(check(member, memberConstraints)).toBeNull();
  });

  it('refuses an empty and a blank last name', () => {
    expect(check({ ...member, lastName: '' }, memberConstraints)).toEqual({ lastName: 'Enter the last name' });
    expect(check({ ...member, lastName: '   ' }, memberConstraints)).toEqual({ lastName: 'Enter the last name' });
    expect(check({ ...member, lastName: undefined }, memberConstraints)).toEqual({ lastName: 'Enter the last name' });
  });

  it('refuses a blank first name and an e-mail that is not one', () => {
    expect(check({ ...member, firstName: ' ', email: 'jordan.reyes' }, memberConstraints)).toEqual({
      firstName: 'Enter the first name',
      email: 'Enter an e-mail address like name@example.com',
    });
  });

  it('refuses a plan with no description', () => {
    expect(check({ ...plan, description: '  ' }, planConstraints)).toEqual({ description: 'Enter a description: it is what the desk reads to the member' });
    expect(check(plan, planConstraints)).toBeNull();
  });

  it('refuses a price that is not a whole number of cents above zero', () => {
    expect(check({ ...plan, priceCents: 0 }, planConstraints)).toHaveProperty('priceCents');
    expect(check({ ...plan, priceCents: 29.5 }, planConstraints)).toHaveProperty('priceCents');
  });

  it('knows an e-mail address without a regular expression', () => {
    expect(looksLikeEmail('zoe.castellanos@example.com')).toBe(true);
    for (const text of ['', 'zoe', 'zoe@', '@example.com', 'zoe@example', 'zoe castellanos@example.com', 'zoe@@example.com', 'zoe@example.com.']) {
      expect(looksLikeEmail(text), text).toBe(false);
    }
  });

  it('never uses the email, url or format validators of the library', () => {
    const used = Object.entries(validators)
      .filter(([name]) => name.endsWith('Constraints'))
      .flatMap(([, constraints]) => Object.values(constraints).flatMap((rules) => Object.keys(rules)));
    expect(used.length).toBeGreaterThan(10);
    expect(used.filter((rule) => ['email', 'url', 'format'].includes(rule))).toEqual([]);
  });
});
