/**
 * The 80 sample members. Days are counted from today, so the chain looks the same on any date:
 * `through` is the last paid day of a monthly or annual plan (-14 is two weeks ago), `bought` the
 * day a pack was bought, `left` the visits still in it and `lastVisit` the last day the member came.
 *
 * The first block is the members the screens are checked against; each has the state its line says.
 */
export const MEMBERS = [
  // Paid until the end of the month; 14 visits in the last 30 days, none today.
  { first: 'Marcus', last: 'Bell', home: 'denver', plan: 'monthly', joined: '2023-03-14', through: 28, keyTag: 'TG-204817', phone: '(303) 555-0142', birthday: '1991-06-02', emergencyContact: 'Dana Bell · (303) 555-0177', payments: [['card', 0], ['cash', 2], ['card', 0]] },
  // A pack with 4 visits left, the last one used two days ago.
  { first: 'Grace', last: 'Okafor', home: 'boulder', plan: 'pack', joined: '2025-02-08', bought: -52, left: 4, lastVisit: -2 },
  // A pack with nothing left, the last visit used five days ago.
  { first: 'Luis', last: 'Herrera', home: 'denver', plan: 'pack', joined: '2024-09-21', bought: -74, left: 0, lastVisit: -5 },
  // Due 13 days ago: past the 7 days of grace.
  { first: 'Hannah', last: 'Kim', home: 'denver', plan: 'monthly', joined: '2022-08-20', through: -14, lastVisit: -14 },
  // Due 5 days ago: still in grace.
  { first: 'Owen', last: 'Park', home: 'denver', plan: 'monthly', joined: '2024-01-28', through: -6 },
  // An annual plan whose renewal was due 9 days ago.
  { first: 'Chloé', last: 'Martin', home: 'denver', plan: 'annual', joined: '2023-11-24', through: -10 },
  { first: 'Theo', last: 'Nakamura', home: 'denver', plan: 'student', joined: '2025-08-22', through: -12 },
  { first: 'Renee', last: 'Jackson', home: 'denver', plan: 'monthly', joined: '2021-10-25', through: -9 },
  // Frozen since three weeks ago, until January 4.
  { first: 'Sofia', last: 'de la Cruz', home: 'boulder', plan: 'monthly', joined: '2022-04-04', through: 45, frozenFrom: -23, frozenUntil: 32, lastVisit: -24 },
  // Canceled; the last paid day was more than two months ago.
  { first: 'Anna', last: 'van der Berg', home: 'boulder', plan: 'annual', joined: '2021-09-30', through: -64, canceled: -70, lastVisit: -64 },
  // A day pass bought and used today.
  { first: 'Dmitri', last: 'Volkov', home: 'denver', plan: 'dayPass', joined: '2026-12-03', bought: 0, left: 0, relativeJoin: 0 },
  { first: 'Zoë', last: 'Castellanos', home: 'denver', plan: 'annual', joined: '2024-03-02', through: 88 },
  { first: 'Liam', last: 'O\'Brien', home: 'fortCollins', plan: 'monthly', joined: '2023-06-22', through: 18 },
  { first: 'Ángel', last: 'Ramírez', home: 'boulder', plan: 'annual', joined: '2022-08-14', through: 253 },
  { first: 'Elena', last: 'Ramos', home: 'fortCollins', plan: 'monthly', joined: '2025-05-12', through: 9 },
  { first: 'Inés', last: 'Álvarez', home: 'denver', plan: 'student', joined: '2025-09-23', through: 20 },
  { first: 'Avery', last: 'Collins', home: 'fortCollins', plan: 'student', joined: '2024-09-14', through: 11 },

  // The three yearly plans the chain no longer sells.
  { first: 'Walter', last: 'Greene', home: 'denver', plan: 'foundersAnnual', joined: '2021-03-15', through: 45 },
  { first: 'Miriam', last: 'Katz', home: 'boulder', plan: 'foundersAnnual', joined: '2021-05-02', through: 150 },
  { first: 'Deepak', last: 'Nair', home: 'denver', plan: 'corporateAnnual', joined: '2023-01-09', through: 37 },
  { first: 'Yuki', last: 'Tanaka', home: 'fortCollins', plan: 'corporateAnnual', joined: '2023-06-19', through: 198 },
  { first: 'Rosa', last: 'Delgado', home: 'boulder', plan: 'familyAnnual', joined: '2024-01-20', through: 48 },
  { first: 'Henry', last: 'Whitaker', home: 'fortCollins', plan: 'familyAnnual', joined: '2024-11-11', through: 343 },
  { first: 'Gloria', last: 'Jensen', home: 'denver', plan: 'foundersMonthly', joined: '2021-03-09', through: 16 },
  { first: 'Arthur', last: 'Pike', home: 'boulder', plan: 'foundersMonthly', joined: '2021-06-27', through: 5 },
  { first: 'Lorraine', last: 'Scott', home: 'fortCollins', plan: 'foundersMonthly', joined: '2022-02-13', through: 22 },

  // Monthly.
  { first: 'Noah', last: 'Fischer', home: 'denver', plan: 'monthly', joined: '2022-01-17', through: 14 },
  { first: 'Olivia', last: 'Marsh', home: 'denver', plan: 'monthly', joined: '2023-09-05', through: 3 },
  { first: 'Ethan', last: 'Cole', home: 'denver', plan: 'monthly', joined: '2024-06-11', through: 25 },
  { first: 'Maya', last: 'Lindqvist', home: 'denver', plan: 'monthly', joined: '2025-01-06', through: 7 },
  { first: 'Caleb', last: 'Ortiz', home: 'denver', plan: 'monthly', joined: '2021-11-29', through: 19 },
  { first: 'Jasmine', last: 'Carter', home: 'denver', plan: 'monthly', joined: '2026-02-16', through: 12 },
  // Due 2 days ago: in grace.
  { first: 'Peter', last: 'Novak', home: 'denver', plan: 'monthly', joined: '2022-07-08', through: -3 },
  { first: 'Simone', last: 'Laurent', home: 'denver', plan: 'monthly', joined: '2025-10-30', through: 27 },
  { first: 'Tyrone', last: 'Hayes', home: 'denver', plan: 'monthly', joined: '2023-04-18', through: 1 },
  { first: 'Rachel', last: 'Abrams', home: 'denver', plan: 'monthly', joined: '2024-12-02', through: 29 },
  { first: 'Victor', last: 'Salazar', home: 'boulder', plan: 'monthly', joined: '2022-10-10', through: 6 },
  { first: 'Emily', last: 'Sato', home: 'boulder', plan: 'monthly', joined: '2023-12-14', through: 10 },
  { first: 'Jonah', last: 'Reed', home: 'boulder', plan: 'monthly', joined: '2021-08-23', through: 21 },
  { first: 'Aisha', last: 'Rahman', home: 'boulder', plan: 'monthly', joined: '2025-03-31', through: 26 },
  { first: 'Connor', last: 'Walsh', home: 'boulder', plan: 'monthly', joined: '2024-05-07', through: 2 },
  { first: 'Lucia', last: 'Ferrari', home: 'boulder', plan: 'monthly', joined: '2026-04-21', through: 17 },
  { first: 'Samir', last: 'Haddad', home: 'boulder', plan: 'monthly', joined: '2023-02-26', through: 23 },
  // Due 10 days ago: overdue.
  { first: 'Megan', last: 'Doyle', home: 'boulder', plan: 'monthly', joined: '2022-05-19', through: -11 },
  { first: 'Isaac', last: 'Thornton', home: 'fortCollins', plan: 'monthly', joined: '2024-08-03', through: 13 },
  { first: 'Bianca', last: 'Moretti', home: 'fortCollins', plan: 'monthly', joined: '2021-12-12', through: 4 },
  // Due 19 days ago: overdue.
  { first: 'Derek', last: 'Lawson', home: 'fortCollins', plan: 'monthly', joined: '2023-07-30', through: -20 },
  { first: 'Naomi', last: 'Feldman', home: 'fortCollins', plan: 'monthly', joined: '2025-06-16', through: 24 },
  { first: 'Gavin', last: 'McAllister', home: 'fortCollins', plan: 'monthly', joined: '2022-03-28', through: 15 },
  { first: 'Tessa', last: 'Byrne', home: 'fortCollins', plan: 'monthly', joined: '2026-01-12', through: 8 },
  { first: 'Omar', last: 'Farouk', home: 'fortCollins', plan: 'monthly', joined: '2024-02-24', through: 20 },
  { first: 'Kelly', last: 'Nguyen', home: 'fortCollins', plan: 'monthly', joined: '2023-10-09', through: 11 },

  // Annual.
  { first: 'Julia', last: 'Stein', home: 'denver', plan: 'annual', joined: '2022-02-07', through: 66 },
  { first: 'Andre', last: 'Baptiste', home: 'denver', plan: 'annual', joined: '2024-07-15', through: 224 },
  // An annual plan that comes up for renewal in three weeks.
  { first: 'Fiona', last: 'Gallagher', home: 'denver', plan: 'annual', joined: '2021-12-25', through: 21 },
  { first: 'Kenji', last: 'Mori', home: 'denver', plan: 'annual', joined: '2025-04-28', through: 146 },
  { first: 'Paula', last: 'Reyes', home: 'boulder', plan: 'annual', joined: '2023-05-21', through: 169 },
  { first: 'Stefan', last: 'Kowalski', home: 'boulder', plan: 'annual', joined: '2022-12-18', through: 14 },
  { first: 'Hui', last: 'Zhang', home: 'boulder', plan: 'annual', joined: '2025-09-01', through: 271 },
  { first: 'Clara', last: 'Benson', home: 'fortCollins', plan: 'annual', joined: '2024-03-10', through: 97 },
  { first: 'Malik', last: 'Jefferson', home: 'fortCollins', plan: 'annual', joined: '2021-07-04', through: 212 },
  { first: 'Ingrid', last: 'Olsen', home: 'fortCollins', plan: 'annual', joined: '2023-01-22', through: 49 },

  // Students.
  { first: 'Diego', last: 'Fuentes', home: 'denver', plan: 'student', joined: '2025-08-25', through: 21 },
  // Due yesterday: in grace.
  { first: 'Lily', last: 'Chen', home: 'denver', plan: 'student', joined: '2024-09-02', through: -2 },
  { first: 'Brandon', last: 'Tate', home: 'denver', plan: 'student', joined: '2026-01-19', through: 15 },
  { first: 'Sara', last: 'Lindgren', home: 'boulder', plan: 'student', joined: '2025-01-13', through: 9 },
  { first: 'Mateo', last: 'Vargas', home: 'boulder', plan: 'student', joined: '2024-08-26', through: 23 },
  { first: 'Ruby', last: 'Patel', home: 'fortCollins', plan: 'student', joined: '2025-09-08', through: 5 },
  { first: 'Jake', last: 'Sullivan', home: 'fortCollins', plan: 'student', joined: '2026-08-24', through: 20 },
  { first: 'Amara', last: 'Obi', home: 'fortCollins', plan: 'student', joined: '2024-01-15', through: 12 },

  // Packs of visits. Two have one visit left, and one ran out of time with visits in it.
  { first: 'Nina', last: 'Petrova', home: 'denver', plan: 'pack', joined: '2025-11-03', bought: -40, left: 6 },
  { first: 'Carlos', last: 'Mendoza', home: 'denver', plan: 'pack', joined: '2024-04-13', bought: -61, left: 1 },
  { first: 'Wendy', last: 'Huang', home: 'denver', plan: 'pack', joined: '2026-03-07', bought: -12, left: 8 },
  { first: 'Grant', last: 'Hollis', home: 'boulder', plan: 'pack', joined: '2025-07-19', bought: -200, left: 3 },
  { first: 'Leah', last: 'Goldberg', home: 'boulder', plan: 'pack', joined: '2023-08-12', bought: -47, left: 1 },
  { first: 'Tomás', last: 'Silva', home: 'boulder', plan: 'pack', joined: '2026-06-05', bought: -25, left: 5 },
  { first: 'Erin', last: 'Kowalczyk', home: 'fortCollins', plan: 'pack', joined: '2024-10-26', bought: -33, left: 7 },
  { first: 'Bashir', last: 'Karimi', home: 'fortCollins', plan: 'pack', joined: '2025-12-20', bought: -18, left: 9 },

  // Day passes of other days: used, and no longer valid.
  { first: 'Felix', last: 'Brandt', home: 'denver', plan: 'dayPass', joined: '2026-11-30', bought: -3, left: 0, relativeJoin: -3 },
  { first: 'Corinne', last: 'Blake', home: 'boulder', plan: 'dayPass', joined: '2026-11-23', bought: -10, left: 0, relativeJoin: -10 },
];

/** Members who also trained at another gym of the chain in the last week. */
export const TWO_GYMS = ['Marcus Bell', 'Noah Fischer', 'Emily Sato', 'Isaac Thornton', 'Julia Stein', 'Paula Reyes'];
