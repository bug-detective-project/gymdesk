import validate from 'validate.js';

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// An e-mail address, checked by hand: one @, something before it, and a domain with a dot inside.
export function looksLikeEmail(text) {
  if (typeof text !== 'string' || text.indexOf(' ') !== -1) {
    return false;
  }
  const parts = text.split('@');
  if (parts.length !== 2 || parts[0].length === 0) {
    return false;
  }
  const domain = parts[1];
  const dot = domain.indexOf('.');
  return dot > 0 && domain.charAt(domain.length - 1) !== '.' && domain.indexOf('..') === -1;
}

validate.validators.emailAddress = function (value, options) {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  return looksLikeEmail(value) ? undefined : options.message;
};

// A day of the calendar, as the forms send it: 2026-12-03.
validate.validators.day = function (value, options) {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const valid = typeof value === 'string' && DAY.test(value) && !Number.isNaN(Date.parse(value + 'T00:00:00Z'));
  return valid ? undefined : options.message;
};

const NAME = {
  firstName: {
    presence: { allowEmpty: false, message: '^Enter the first name' },
    length: { maximum: 60, message: '^The first name is too long' },
  },
  lastName: {
    presence: { allowEmpty: false, message: '^Enter the last name' },
    length: { maximum: 60, message: '^The last name is too long' },
  },
  email: {
    presence: { allowEmpty: false, message: '^Enter the e-mail' },
    emailAddress: { message: '^Enter an e-mail address like name@example.com' },
  },
  phone: {
    length: { maximum: 30, message: '^The phone is too long' },
  },
  birthday: {
    day: { message: '^Enter the birthday as a date' },
  },
};

export const memberConstraints = {
  ...NAME,
  homeLocationId: {
    presence: { message: '^Choose the home location' },
    numericality: { onlyInteger: true, message: '^Choose the home location' },
  },
  planId: {
    presence: { message: '^Choose a plan' },
    numericality: { onlyInteger: true, message: '^Choose a plan' },
  },
};

export const contactConstraints = {
  ...NAME,
  emergencyContact: {
    length: { maximum: 120, message: '^The emergency contact is too long' },
  },
};

export const planConstraints = {
  name: {
    presence: { allowEmpty: false, message: '^Enter the name of the plan' },
    length: { maximum: 60, message: '^The name is too long' },
  },
  description: {
    presence: { allowEmpty: false, message: '^Enter a description: it is what the desk reads to the member' },
    length: { maximum: 200, message: '^The description is too long' },
  },
  priceCents: {
    presence: { message: '^Enter the price' },
    numericality: { onlyInteger: true, greaterThan: 0, message: '^Enter a price above zero' },
  },
  discountPercent: {
    numericality: { onlyInteger: true, greaterThanOrEqualTo: 0, lessThanOrEqualTo: 90, message: '^Enter a discount from 0 to 90' },
  },
  visits: {
    numericality: { onlyInteger: true, greaterThan: 0, message: '^Enter how many visits the pack has' },
  },
  validMonths: {
    numericality: { onlyInteger: true, greaterThan: 0, message: '^Enter for how many months the pack is valid' },
  },
};

export const paymentConstraints = {
  memberId: {
    presence: { message: '^Choose the member' },
    numericality: { onlyInteger: true, message: '^Choose the member' },
  },
  method: {
    presence: { allowEmpty: false, message: '^Choose card, cash or bank transfer' },
    inclusion: { within: ['card', 'cash', 'transfer'], message: '^Choose card, cash or bank transfer' },
  },
  paidOn: {
    day: { message: '^Enter the payment day as a date' },
  },
  dueOn: {
    day: { message: '^Say which due day is being paid' },
  },
};

export const freezeConstraints = {
  from: {
    presence: { allowEmpty: false, message: '^Enter the first day of the freeze' },
    day: { message: '^Enter the first day of the freeze as a date' },
  },
  until: {
    presence: { allowEmpty: false, message: '^Enter the last day of the freeze' },
    day: { message: '^Enter the last day of the freeze as a date' },
  },
};

// Checks a body against its constraints. Gives null when it is fine, or one message for each
// field that is not: { lastName: 'Enter the last name' }.
export function check(body, constraints) {
  const errors = validate(body || {}, constraints);
  if (!errors) {
    return null;
  }
  const fields = {};
  Object.keys(errors).forEach(function (name) {
    fields[name] = errors[name][0];
  });
  return fields;
}
