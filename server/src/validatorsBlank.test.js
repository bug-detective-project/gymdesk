import { describe, expect, it } from 'vitest';
import { useApi } from './test/api.js';
import { check, contactConstraints, memberConstraints, planConstraints } from './validators.js';

const member = { firstName: 'Jordan', lastName: 'Reyes', email: 'jordan.reyes@example.com', phone: '(720) 555-0119', birthday: '1998-04-17', homeLocationId: 1, planId: 2, method: 'card' };
const plan = { name: 'Weekend Monthly', kind: 'monthly', priceCents: 2900, description: 'Saturdays and Sundays only.' };
const BLANKS = ['', '   '];

describe('a required text that is empty or only spaces is refused', () => {
  const api = useApi({ database: true });

  it('the names of a member and of a contact', () => {
    for (const blank of BLANKS) {
      expect(check({ ...member, firstName: blank }, memberConstraints)).toEqual({ firstName: 'Enter the first name' });
      expect(check({ ...member, lastName: blank }, memberConstraints)).toEqual({ lastName: 'Enter the last name' });
      expect(check({ ...member, lastName: blank }, contactConstraints)).toHaveProperty('lastName', 'Enter the last name');
    }
  });

  it('the name and the description of a plan', () => {
    for (const blank of BLANKS) {
      expect(check({ ...plan, name: blank }, planConstraints)).toEqual({ name: 'Enter the name of the plan' });
      expect(check({ ...plan, description: blank }, planConstraints)).toEqual({ description: 'Enter a description: it is what the desk reads to the member' });
    }
  });

  it('the API refuses a new member with a blank last name and creates nobody', async () => {
    const { status, body } = await api.post('/api/members', { ...member, lastName: '   ' });
    expect(status).toBe(422);
    expect(body.fields).toEqual({ lastName: 'Enter the last name' });
    expect((await api.get('/api/members')).body.members).toHaveLength(80);
  });

  it('the API refuses a contact saved with an empty first name', async () => {
    const marcus = await api.member('Marcus', 'Bell');
    const { status, body } = await api.put(`/api/members/${marcus.id}`, { firstName: '', lastName: 'Bell', email: 'marcus.bell@example.com' });
    expect(status).toBe(422);
    expect(body.fields).toHaveProperty('firstName', 'Enter the first name');
  });

  it('the API refuses a plan with a blank description', async () => {
    const { status, body } = await api.post('/api/plans', { ...plan, description: '   ' });
    expect(status).toBe(422);
    expect(body.fields).toEqual({ description: 'Enter a description: it is what the desk reads to the member' });
  });
});
