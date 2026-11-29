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
  // February 30 is read by Date as March 2: a real day comes back as it went in.
  const date = typeof value === 'string' && DAY.test(value) ? new Date(value + 'T00:00:00Z') : null;
  const valid = date !== null && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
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

const METHOD = {
  inclusion: { within: ['card', 'cash', 'transfer'], message: '^Choose card, cash or bank transfer' },
};

export const memberConstraints = {
  ...NAME,
  method: METHOD,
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

// What a change of plan sends.
export const planChangeConstraints = {
  planId: {
    presence: { message: '^Choose a plan' },
    numericality: { onlyInteger: true, message: '^Choose a plan' },
  },
  method: METHOD,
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
  const values = body || {};
  const fields = {};
  // A list or an object where a text or a number belongs is refused before the library sees it.
  Object.keys(constraints).forEach(function (name) {
    if (values[name] !== null && typeof values[name] === 'object') {
      const presence = constraints[name].presence;
      fields[name] = presence && presence.message ? presence.message.replace(/^\^/, '') : 'This is not a valid value';
    }
  });
  if (Object.keys(fields).length > 0) {
    return fields;
  }
  const errors = validate(values, constraints);
  if (!errors) {
    return null;
  }
  Object.keys(errors).forEach(function (name) {
    fields[name] = errors[name][0];
  });
  return fields;
}
