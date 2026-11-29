-- The GymDesk database as it was before the plan kinds were repaired: every migration of main up to,
-- and not including, 20261120120000_plan_kinds.js, and the sample chain of that time, whose three old
-- annual plans were typed by hand ("Annual", "yearly", "ANNUAL "). The visits are left out: the ticket
-- is about the plans. Written with pg_dump from the sample chain of 2026-12-03; the QA runs it on an
-- empty database and then runs the player's npm run db:migrate.

DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.12 (Debian 17.12-1.pgdg13+1)
-- Dumped by pg_dump version 17.12 (Debian 17.12-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: denied_checkins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.denied_checkins (
    id integer NOT NULL,
    member_id integer NOT NULL,
    loc_id integer NOT NULL,
    reason text NOT NULL,
    at timestamp with time zone NOT NULL
);


--
-- Name: denied_checkins_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.denied_checkins_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: denied_checkins_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.denied_checkins_id_seq OWNED BY public.denied_checkins.id;


--
-- Name: knex_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.knex_migrations (
    id integer NOT NULL,
    name character varying(255),
    batch integer,
    migration_time timestamp with time zone
);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.knex_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.knex_migrations_id_seq OWNED BY public.knex_migrations.id;


--
-- Name: knex_migrations_lock; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.knex_migrations_lock (
    index integer NOT NULL,
    is_locked integer
);


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.knex_migrations_lock_index_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.knex_migrations_lock_index_seq OWNED BY public.knex_migrations_lock.index;


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id integer NOT NULL,
    name text NOT NULL,
    capacity integer NOT NULL
);


--
-- Name: locations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.locations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: locations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.locations_id_seq OWNED BY public.locations.id;


--
-- Name: members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.members (
    id integer NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text NOT NULL,
    phone text,
    birthday date,
    key_tag text NOT NULL,
    loc_id integer NOT NULL,
    plan_id integer NOT NULL,
    paid_through date,
    visits_left integer,
    pack_expires_on date,
    canceled_on date,
    joined_on date NOT NULL,
    emergency_contact text,
    frozen_from date,
    frozen_until date,
    cancel_reason text
);


--
-- Name: members_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.members_id_seq OWNED BY public.members.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    member_id integer NOT NULL,
    plan_id integer NOT NULL,
    ref text NOT NULL,
    due_on date NOT NULL,
    paid_on date NOT NULL,
    method text NOT NULL,
    amount_cents integer NOT NULL
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.plans (
    id integer NOT NULL,
    name text NOT NULL,
    kind text NOT NULL,
    price_cents integer NOT NULL,
    discount_percent integer DEFAULT 0 NOT NULL,
    visits integer,
    valid_months integer,
    description text NOT NULL,
    archived_at timestamp with time zone
);


--
-- Name: plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.plans_id_seq OWNED BY public.plans.id;


--
-- Name: visits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visits (
    id integer NOT NULL,
    member_id integer NOT NULL,
    loc_id integer NOT NULL,
    checked_in_at timestamp with time zone NOT NULL,
    checked_out_at timestamp with time zone,
    day date NOT NULL
);


--
-- Name: visits_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.visits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: visits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.visits_id_seq OWNED BY public.visits.id;


--
-- Name: denied_checkins id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denied_checkins ALTER COLUMN id SET DEFAULT nextval('public.denied_checkins_id_seq'::regclass);


--
-- Name: knex_migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations ALTER COLUMN id SET DEFAULT nextval('public.knex_migrations_id_seq'::regclass);


--
-- Name: knex_migrations_lock index; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations_lock ALTER COLUMN index SET DEFAULT nextval('public.knex_migrations_lock_index_seq'::regclass);


--
-- Name: locations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations ALTER COLUMN id SET DEFAULT nextval('public.locations_id_seq'::regclass);


--
-- Name: members id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members ALTER COLUMN id SET DEFAULT nextval('public.members_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans ALTER COLUMN id SET DEFAULT nextval('public.plans_id_seq'::regclass);


--
-- Name: visits id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visits ALTER COLUMN id SET DEFAULT nextval('public.visits_id_seq'::regclass);


--
-- Data for Name: denied_checkins; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: knex_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.knex_migrations (id, name, batch, migration_time) VALUES (1, '20210308090000_init.js', 1, '2026-11-29 15:47:15.914+00');
INSERT INTO public.knex_migrations (id, name, batch, migration_time) VALUES (2, '20230612100000_visits_checkout.js', 1, '2026-11-29 15:47:15.922+00');
INSERT INTO public.knex_migrations (id, name, batch, migration_time) VALUES (3, '20250203110000_freeze_and_denied.js', 1, '2026-11-29 15:47:15.93+00');
INSERT INTO public.knex_migrations (id, name, batch, migration_time) VALUES (4, '20250310120000_cancel_reason.js', 1, '2026-11-29 15:47:15.932+00');


--
-- Data for Name: knex_migrations_lock; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.knex_migrations_lock (index, is_locked) VALUES (1, 0);


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.locations (id, name, capacity) VALUES (1, 'Denver LoDo', 120);
INSERT INTO public.locations (id, name, capacity) VALUES (2, 'Boulder', 90);
INSERT INTO public.locations (id, name, capacity) VALUES (3, 'Fort Collins', 80);


--
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (1, 'Marcus', 'Bell', 'marcus.bell@example.com', '(303) 555-0142', '1991-06-02', 'TG-204817', 1, 1, '2026-12-31', NULL, NULL, NULL, '2023-03-14', 'Dana Bell · (303) 555-0177', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (2, 'Grace', 'Okafor', 'grace.okafor@example.com', '(303) 555-0101', '1993-07-16', 'TG-307919', 2, 4, NULL, 4, '2027-04-12', NULL, '2025-02-08', 'Riley Okafor · (303) 555-0198', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (3, 'Luis', 'Herrera', 'luis.herrera@example.com', '(303) 555-0102', '1963-09-14', 'TG-315838', 1, 4, NULL, 0, '2027-03-20', NULL, '2024-09-21', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (4, 'Hannah', 'Kim', 'hannah.kim@example.com', '(720) 555-0103', '1978-05-20', 'TG-323757', 1, 1, '2026-11-19', NULL, NULL, NULL, '2022-08-20', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (5, 'Owen', 'Park', 'owen.park@example.com', '(303) 555-0104', '1986-02-17', 'TG-331676', 1, 1, '2026-11-27', NULL, NULL, NULL, '2024-01-28', 'Jordan Park · (303) 555-0195', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (6, 'Chloé', 'Martin', 'chloe.martin@example.com', '(720) 555-0105', '1968-09-13', 'TG-339595', 1, 2, '2026-11-23', NULL, NULL, NULL, '2023-11-24', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (7, 'Theo', 'Nakamura', 'theo.nakamura@example.com', '(303) 555-0106', '2002-07-01', 'TG-347514', 1, 3, '2026-11-21', NULL, NULL, NULL, '2025-08-22', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (8, 'Renee', 'Jackson', 'renee.jackson@example.com', '(720) 555-0107', '1990-05-20', 'TG-355433', 1, 1, '2026-11-24', NULL, NULL, NULL, '2021-10-25', 'Jamie Jackson · (720) 555-0192', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (9, 'Sofia', 'de la Cruz', 'sofia.delacruz@example.com', '(303) 555-0108', '1964-03-03', 'TG-363352', 2, 1, '2027-01-17', NULL, NULL, NULL, '2022-04-04', NULL, '2026-11-10', '2027-01-04', NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (10, 'Anna', 'van der Berg', 'anna.vanderberg@example.com', '(303) 555-0109', '1992-12-18', 'TG-371271', 2, 2, '2026-09-30', NULL, NULL, '2026-09-24', '2021-09-30', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (11, 'Dmitri', 'Volkov', 'dmitri.volkov@example.com', '(303) 555-0110', '1992-03-24', 'TG-379190', 1, 5, NULL, 0, '2026-12-03', NULL, '2026-12-03', 'Jamie Volkov · (303) 555-0189', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (12, 'Zoë', 'Castellanos', 'zoe.castellanos@example.com', '(720) 555-0111', '1992-06-24', 'TG-387109', 1, 2, '2027-03-01', NULL, NULL, NULL, '2024-03-02', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (13, 'Liam', 'O''Brien', 'liam.obrien@example.com', '(970) 555-0112', '1991-10-25', 'TG-395028', 3, 1, '2026-12-21', NULL, NULL, NULL, '2023-06-22', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (14, 'Ángel', 'Ramírez', 'angel.ramirez@example.com', '(303) 555-0113', '1999-06-19', 'TG-402947', 2, 2, '2027-08-13', NULL, NULL, NULL, '2022-08-14', 'Jordan Ramírez · (303) 555-0186', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (15, 'Elena', 'Ramos', 'elena.ramos@example.com', '(970) 555-0114', '1997-05-08', 'TG-410866', 3, 1, '2026-12-12', NULL, NULL, NULL, '2025-05-12', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (16, 'Inés', 'Álvarez', 'ines.alvarez@example.com', '(720) 555-0115', '2004-03-14', 'TG-418785', 1, 3, '2026-12-23', NULL, NULL, NULL, '2025-09-23', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (17, 'Avery', 'Collins', 'avery.collins@example.com', '(970) 555-0116', '2004-02-01', 'TG-426704', 3, 3, '2026-12-14', NULL, NULL, NULL, '2024-09-14', 'Riley Collins · (970) 555-0183', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (18, 'Walter', 'Greene', 'walter.greene@example.com', '(720) 555-0117', '1974-01-12', 'TG-434623', 1, 7, '2027-01-17', NULL, NULL, NULL, '2021-03-15', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (19, 'Miriam', 'Katz', 'miriam.katz@example.com', '(303) 555-0118', '1996-02-06', 'TG-442542', 2, 7, '2027-05-02', NULL, NULL, NULL, '2021-05-02', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (20, 'Deepak', 'Nair', 'deepak.nair@example.com', '(720) 555-0119', '1996-12-18', 'TG-450461', 1, 8, '2027-01-09', NULL, NULL, NULL, '2023-01-09', 'Taylor Nair · (720) 555-0180', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (21, 'Yuki', 'Tanaka', 'yuki.tanaka@example.com', '(970) 555-0120', '1996-07-16', 'TG-458380', 3, 8, '2027-06-19', NULL, NULL, NULL, '2023-06-19', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (22, 'Rosa', 'Delgado', 'rosa.delgado@example.com', '(303) 555-0121', '1988-06-12', 'TG-466299', 2, 9, '2027-01-20', NULL, NULL, NULL, '2024-01-20', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (23, 'Henry', 'Whitaker', 'henry.whitaker@example.com', '(970) 555-0122', '1999-03-27', 'TG-474218', 3, 9, '2027-11-11', NULL, NULL, NULL, '2024-11-11', 'Jordan Whitaker · (970) 555-0197', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (24, 'Gloria', 'Jensen', 'gloria.jensen@example.com', '(720) 555-0123', '1991-10-11', 'TG-482137', 1, 6, '2026-12-19', NULL, NULL, NULL, '2021-03-09', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (25, 'Arthur', 'Pike', 'arthur.pike@example.com', '(303) 555-0124', '2001-03-09', 'TG-490056', 2, 6, '2026-12-08', NULL, NULL, NULL, '2021-06-27', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (26, 'Lorraine', 'Scott', 'lorraine.scott@example.com', '(970) 555-0125', '1971-11-03', 'TG-497975', 3, 6, '2026-12-25', NULL, NULL, NULL, '2022-02-13', 'Casey Scott · (970) 555-0194', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (27, 'Noah', 'Fischer', 'noah.fischer@example.com', '(303) 555-0126', '1996-08-18', 'TG-505894', 1, 1, '2026-12-17', NULL, NULL, NULL, '2022-01-17', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (28, 'Olivia', 'Marsh', 'olivia.marsh@example.com', '(720) 555-0127', '1983-12-21', 'TG-513813', 1, 1, '2026-12-06', NULL, NULL, NULL, '2023-09-05', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (29, 'Ethan', 'Cole', 'ethan.cole@example.com', '(303) 555-0128', '1963-02-16', 'TG-521732', 1, 1, '2026-12-28', NULL, NULL, NULL, '2024-06-11', 'Casey Cole · (303) 555-0191', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (30, 'Maya', 'Lindqvist', 'maya.lindqvist@example.com', '(720) 555-0129', '1992-12-25', 'TG-529651', 1, 1, '2026-12-10', NULL, NULL, NULL, '2025-01-06', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (31, 'Caleb', 'Ortiz', 'caleb.ortiz@example.com', '(303) 555-0130', '1963-06-26', 'TG-537570', 1, 1, '2026-12-22', NULL, NULL, NULL, '2021-11-29', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (32, 'Jasmine', 'Carter', 'jasmine.carter@example.com', '(720) 555-0131', '1997-11-11', 'TG-545489', 1, 1, '2026-12-15', NULL, NULL, NULL, '2026-02-16', 'Riley Carter · (720) 555-0188', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (33, 'Peter', 'Novak', 'peter.novak@example.com', '(303) 555-0132', '1992-07-21', 'TG-553408', 1, 1, '2026-11-30', NULL, NULL, NULL, '2022-07-08', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (34, 'Simone', 'Laurent', 'simone.laurent@example.com', '(720) 555-0133', '1973-05-12', 'TG-561327', 1, 1, '2026-12-30', NULL, NULL, NULL, '2025-10-30', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (35, 'Tyrone', 'Hayes', 'tyrone.hayes@example.com', '(303) 555-0134', '1966-11-25', 'TG-569246', 1, 1, '2026-12-04', NULL, NULL, NULL, '2023-04-18', 'Riley Hayes · (303) 555-0185', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (36, 'Rachel', 'Abrams', 'rachel.abrams@example.com', '(720) 555-0135', '1967-04-26', 'TG-577165', 1, 1, '2027-01-01', NULL, NULL, NULL, '2024-12-02', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (37, 'Victor', 'Salazar', 'victor.salazar@example.com', '(303) 555-0136', '1970-05-26', 'TG-585084', 2, 1, '2026-12-09', NULL, NULL, NULL, '2022-10-10', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (38, 'Emily', 'Sato', 'emily.sato@example.com', '(303) 555-0137', '1970-01-21', 'TG-593003', 2, 1, '2026-12-13', NULL, NULL, NULL, '2023-12-14', 'Taylor Sato · (303) 555-0182', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (39, 'Jonah', 'Reed', 'jonah.reed@example.com', '(303) 555-0138', '1989-03-26', 'TG-600922', 2, 1, '2026-12-24', NULL, NULL, NULL, '2021-08-23', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (40, 'Aisha', 'Rahman', 'aisha.rahman@example.com', '(303) 555-0139', '1964-06-05', 'TG-608841', 2, 1, '2026-12-29', NULL, NULL, NULL, '2025-03-31', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (41, 'Connor', 'Walsh', 'connor.walsh@example.com', '(303) 555-0140', '1970-04-10', 'TG-616760', 2, 1, '2026-12-05', NULL, NULL, NULL, '2024-05-07', 'Casey Walsh · (303) 555-0199', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (42, 'Lucia', 'Ferrari', 'lucia.ferrari@example.com', '(303) 555-0141', '2001-02-12', 'TG-624679', 2, 1, '2026-12-20', NULL, NULL, NULL, '2026-04-21', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (43, 'Samir', 'Haddad', 'samir.haddad@example.com', '(303) 555-0180', '1965-11-03', 'TG-632598', 2, 1, '2026-12-26', NULL, NULL, NULL, '2023-02-26', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (44, 'Megan', 'Doyle', 'megan.doyle@example.com', '(303) 555-0143', '1992-10-28', 'TG-640517', 2, 1, '2026-11-22', NULL, NULL, NULL, '2022-05-19', 'Riley Doyle · (303) 555-0196', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (45, 'Isaac', 'Thornton', 'isaac.thornton@example.com', '(970) 555-0144', '1991-10-06', 'TG-648436', 3, 1, '2026-12-16', NULL, NULL, NULL, '2024-08-03', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (46, 'Bianca', 'Moretti', 'bianca.moretti@example.com', '(970) 555-0145', '1983-10-25', 'TG-656355', 3, 1, '2026-12-07', NULL, NULL, NULL, '2021-12-12', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (47, 'Derek', 'Lawson', 'derek.lawson@example.com', '(970) 555-0146', '2000-10-11', 'TG-664274', 3, 1, '2026-11-13', NULL, NULL, NULL, '2023-07-30', 'Riley Lawson · (970) 555-0193', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (48, 'Naomi', 'Feldman', 'naomi.feldman@example.com', '(970) 555-0147', '1973-02-02', 'TG-672193', 3, 1, '2026-12-27', NULL, NULL, NULL, '2025-06-16', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (49, 'Gavin', 'McAllister', 'gavin.mcallister@example.com', '(970) 555-0148', '1999-10-20', 'TG-680112', 3, 1, '2026-12-18', NULL, NULL, NULL, '2022-03-28', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (50, 'Tessa', 'Byrne', 'tessa.byrne@example.com', '(970) 555-0149', '1983-10-06', 'TG-688031', 3, 1, '2026-12-11', NULL, NULL, NULL, '2026-01-12', 'Sam Byrne · (970) 555-0190', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (51, 'Omar', 'Farouk', 'omar.farouk@example.com', '(970) 555-0150', '1973-08-08', 'TG-695950', 3, 1, '2026-12-23', NULL, NULL, NULL, '2024-02-24', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (52, 'Kelly', 'Nguyen', 'kelly.nguyen@example.com', '(970) 555-0151', '1999-12-03', 'TG-703869', 3, 1, '2026-12-14', NULL, NULL, NULL, '2023-10-09', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (53, 'Julia', 'Stein', 'julia.stein@example.com', '(303) 555-0152', '1974-10-23', 'TG-711788', 1, 2, '2027-02-07', NULL, NULL, NULL, '2022-02-07', 'Jamie Stein · (303) 555-0187', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (54, 'Andre', 'Baptiste', 'andre.baptiste@example.com', '(720) 555-0153', '1983-05-27', 'TG-719707', 1, 2, '2027-07-15', NULL, NULL, NULL, '2024-07-15', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (55, 'Fiona', 'Gallagher', 'fiona.gallagher@example.com', '(303) 555-0154', '1982-04-15', 'TG-727626', 1, 2, '2026-12-24', NULL, NULL, NULL, '2021-12-25', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (56, 'Kenji', 'Mori', 'kenji.mori@example.com', '(720) 555-0155', '1992-07-23', 'TG-735545', 1, 2, '2027-04-28', NULL, NULL, NULL, '2025-04-28', 'Alex Mori · (720) 555-0184', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (57, 'Paula', 'Reyes', 'paula.reyes@example.com', '(303) 555-0156', '1995-03-11', 'TG-743464', 2, 2, '2027-05-21', NULL, NULL, NULL, '2023-05-21', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (58, 'Stefan', 'Kowalski', 'stefan.kowalski@example.com', '(303) 555-0157', '1998-08-26', 'TG-751383', 2, 2, '2026-12-17', NULL, NULL, NULL, '2022-12-18', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (59, 'Hui', 'Zhang', 'hui.zhang@example.com', '(303) 555-0158', '1983-06-12', 'TG-759302', 2, 2, '2027-08-31', NULL, NULL, NULL, '2025-09-01', 'Jordan Zhang · (303) 555-0181', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (60, 'Clara', 'Benson', 'clara.benson@example.com', '(970) 555-0159', '1967-04-21', 'TG-767221', 3, 2, '2027-03-10', NULL, NULL, NULL, '2024-03-10', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (61, 'Malik', 'Jefferson', 'malik.jefferson@example.com', '(970) 555-0160', '1971-06-17', 'TG-775140', 3, 2, '2027-07-03', NULL, NULL, NULL, '2021-07-04', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (62, 'Ingrid', 'Olsen', 'ingrid.olsen@example.com', '(970) 555-0161', '2000-04-22', 'TG-783059', 3, 2, '2027-01-21', NULL, NULL, NULL, '2023-01-22', 'Jordan Olsen · (970) 555-0198', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (63, 'Diego', 'Fuentes', 'diego.fuentes@example.com', '(303) 555-0162', '2005-03-16', 'TG-790978', 1, 3, '2026-12-24', NULL, NULL, NULL, '2025-08-25', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (64, 'Lily', 'Chen', 'lily.chen@example.com', '(720) 555-0163', '2003-03-07', 'TG-798897', 1, 3, '2026-12-01', NULL, NULL, NULL, '2024-09-02', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (65, 'Brandon', 'Tate', 'brandon.tate@example.com', '(303) 555-0164', '2005-12-15', 'TG-806816', 1, 3, '2026-12-18', NULL, NULL, NULL, '2026-01-19', 'Alex Tate · (303) 555-0195', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (66, 'Sara', 'Lindgren', 'sara.lindgren@example.com', '(303) 555-0165', '2005-05-26', 'TG-814735', 2, 3, '2026-12-12', NULL, NULL, NULL, '2025-01-13', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (67, 'Mateo', 'Vargas', 'mateo.vargas@example.com', '(303) 555-0166', '2007-10-07', 'TG-822654', 2, 3, '2026-12-26', NULL, NULL, NULL, '2024-08-26', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (68, 'Ruby', 'Patel', 'ruby.patel@example.com', '(970) 555-0167', '2003-09-21', 'TG-830573', 3, 3, '2026-12-08', NULL, NULL, NULL, '2025-09-08', 'Riley Patel · (970) 555-0192', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (69, 'Jake', 'Sullivan', 'jake.sullivan@example.com', '(970) 555-0168', '2000-08-26', 'TG-838492', 3, 3, '2026-12-23', NULL, NULL, NULL, '2026-08-24', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (70, 'Amara', 'Obi', 'amara.obi@example.com', '(970) 555-0169', '2003-07-05', 'TG-846411', 3, 3, '2026-12-15', NULL, NULL, NULL, '2024-01-15', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (71, 'Nina', 'Petrova', 'nina.petrova@example.com', '(303) 555-0170', '1971-04-25', 'TG-854330', 1, 4, NULL, 6, '2027-04-24', NULL, '2025-11-03', 'Casey Petrova · (303) 555-0189', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (72, 'Carlos', 'Mendoza', 'carlos.mendoza@example.com', '(720) 555-0171', '1980-11-03', 'TG-862249', 1, 4, NULL, 1, '2027-04-03', NULL, '2024-04-13', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (73, 'Wendy', 'Huang', 'wendy.huang@example.com', '(303) 555-0172', '1968-06-25', 'TG-870168', 1, 4, NULL, 8, '2027-05-21', NULL, '2026-03-07', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (74, 'Grant', 'Hollis', 'grant.hollis@example.com', '(303) 555-0173', '2001-08-21', 'TG-878087', 2, 4, NULL, 3, '2026-11-17', NULL, '2025-07-19', 'Morgan Hollis · (303) 555-0186', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (75, 'Leah', 'Goldberg', 'leah.goldberg@example.com', '(303) 555-0174', '1972-09-01', 'TG-886006', 2, 4, NULL, 1, '2027-04-17', NULL, '2023-08-12', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (76, 'Tomás', 'Silva', 'tomas.silva@example.com', '(303) 555-0175', '1990-09-27', 'TG-893925', 2, 4, NULL, 5, '2027-05-08', NULL, '2026-06-05', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (77, 'Erin', 'Kowalczyk', 'erin.kowalczyk@example.com', '(970) 555-0176', '1975-08-25', 'TG-901844', 3, 4, NULL, 7, '2027-04-30', NULL, '2024-10-26', 'Jamie Kowalczyk · (970) 555-0183', NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (78, 'Bashir', 'Karimi', 'bashir.karimi@example.com', '(970) 555-0181', '1985-06-23', 'TG-909763', 3, 4, NULL, 9, '2027-05-15', NULL, '2025-12-20', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (79, 'Felix', 'Brandt', 'felix.brandt@example.com', '(303) 555-0178', '1971-12-10', 'TG-917682', 1, 5, NULL, 0, '2026-11-30', NULL, '2026-11-30', NULL, NULL, NULL, NULL);
INSERT INTO public.members (id, first_name, last_name, email, phone, birthday, key_tag, loc_id, plan_id, paid_through, visits_left, pack_expires_on, canceled_on, joined_on, emergency_contact, frozen_from, frozen_until, cancel_reason) VALUES (80, 'Corinne', 'Blake', 'corinne.blake@example.com', '(303) 555-0179', '1984-08-26', 'TG-925601', 2, 5, NULL, 0, '2026-11-23', NULL, '2026-11-23', 'Taylor Blake · (303) 555-0180', NULL, NULL, NULL);


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (1, 1, 1, 'December', '2026-12-01', '2026-12-01', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (2, 1, 1, 'November', '2026-11-01', '2026-11-03', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (3, 1, 1, 'October', '2026-10-01', '2026-10-01', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (4, 2, 4, '10-Visit Pack', '2026-10-12', '2026-10-12', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (5, 3, 4, '10-Visit Pack', '2026-09-20', '2026-09-20', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (6, 4, 1, 'October', '2026-10-20', '2026-10-22', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (7, 4, 1, 'September', '2026-09-20', '2026-09-22', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (8, 5, 1, 'October', '2026-10-28', '2026-10-31', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (9, 5, 1, 'September', '2026-09-28', '2026-10-01', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (10, 6, 2, 'Nov 2025 to Nov 2026', '2025-11-24', '2025-11-27', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (11, 7, 3, 'October', '2026-10-22', '2026-10-22', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (12, 7, 3, 'September', '2026-09-22', '2026-09-25', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (13, 8, 1, 'October', '2026-10-25', '2026-10-27', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (14, 8, 1, 'September', '2026-09-25', '2026-09-26', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (15, 9, 1, 'December', '2026-12-18', '2026-12-03', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (16, 9, 1, 'November', '2026-11-18', '2026-11-19', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (17, 10, 2, 'Oct 2025 to Sep 2026', '2025-10-01', '2025-10-02', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (18, 11, 5, 'Day Pass', '2026-12-03', '2026-12-03', 'card', 1800);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (19, 12, 2, 'Mar 2026 to Mar 2027', '2026-03-02', '2026-03-05', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (20, 13, 1, 'November', '2026-11-22', '2026-11-24', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (21, 13, 1, 'October', '2026-10-22', '2026-10-23', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (22, 14, 2, 'Aug 2026 to Aug 2027', '2026-08-14', '2026-08-15', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (23, 15, 1, 'November', '2026-11-13', '2026-11-16', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (24, 15, 1, 'October', '2026-10-13', '2026-10-15', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (25, 16, 3, 'November', '2026-11-24', '2026-11-27', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (26, 16, 3, 'October', '2026-10-24', '2026-10-24', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (27, 17, 3, 'November', '2026-11-15', '2026-11-17', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (28, 17, 3, 'October', '2026-10-15', '2026-10-15', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (29, 18, 7, 'December', '2026-12-18', '2026-12-03', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (30, 18, 7, 'November', '2026-11-18', '2026-11-21', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (31, 19, 7, 'April', '2027-04-03', '2026-12-03', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (32, 19, 7, 'March', '2027-03-03', '2026-12-03', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (33, 20, 8, 'December', '2026-12-10', '2026-12-03', 'card', 4500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (34, 20, 8, 'November', '2026-11-10', '2026-11-10', 'card', 4500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (35, 21, 8, 'May', '2027-05-20', '2026-12-03', 'cash', 4500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (36, 21, 8, 'April', '2027-04-20', '2026-12-03', 'transfer', 4500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (37, 22, 9, 'December', '2026-12-21', '2026-12-03', 'cash', 7900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (38, 22, 9, 'November', '2026-11-21', '2026-11-23', 'card', 7900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (39, 23, 9, 'October', '2027-10-12', '2026-12-03', 'card', 7900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (40, 23, 9, 'September', '2027-09-12', '2026-12-03', 'transfer', 7900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (41, 24, 6, 'November', '2026-11-20', '2026-11-22', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (42, 24, 6, 'October', '2026-10-20', '2026-10-20', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (43, 25, 6, 'November', '2026-11-09', '2026-11-09', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (44, 25, 6, 'October', '2026-10-09', '2026-10-09', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (45, 26, 6, 'November', '2026-11-26', '2026-11-27', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (46, 26, 6, 'October', '2026-10-26', '2026-10-27', 'card', 2900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (47, 27, 1, 'November', '2026-11-18', '2026-11-18', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (48, 27, 1, 'October', '2026-10-18', '2026-10-20', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (49, 28, 1, 'November', '2026-11-07', '2026-11-10', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (50, 28, 1, 'October', '2026-10-07', '2026-10-10', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (51, 29, 1, 'November', '2026-11-29', '2026-11-29', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (52, 29, 1, 'October', '2026-10-29', '2026-11-01', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (53, 30, 1, 'November', '2026-11-11', '2026-11-14', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (54, 30, 1, 'October', '2026-10-11', '2026-10-13', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (55, 31, 1, 'November', '2026-11-23', '2026-11-24', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (56, 31, 1, 'October', '2026-10-23', '2026-10-23', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (57, 32, 1, 'November', '2026-11-16', '2026-11-16', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (58, 32, 1, 'October', '2026-10-16', '2026-10-16', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (59, 33, 1, 'November', '2026-11-01', '2026-11-03', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (60, 33, 1, 'October', '2026-10-01', '2026-10-04', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (61, 34, 1, 'November', '2026-11-30', '2026-11-30', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (62, 34, 1, 'October', '2026-10-31', '2026-11-03', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (63, 35, 1, 'November', '2026-11-05', '2026-11-07', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (64, 35, 1, 'October', '2026-10-05', '2026-10-06', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (65, 36, 1, 'December', '2026-12-02', '2026-12-03', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (66, 36, 1, 'November', '2026-11-02', '2026-11-04', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (67, 37, 1, 'November', '2026-11-10', '2026-11-13', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (68, 37, 1, 'October', '2026-10-10', '2026-10-13', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (69, 38, 1, 'November', '2026-11-14', '2026-11-17', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (70, 38, 1, 'October', '2026-10-14', '2026-10-16', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (71, 39, 1, 'November', '2026-11-25', '2026-11-25', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (72, 39, 1, 'October', '2026-10-25', '2026-10-26', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (73, 40, 1, 'November', '2026-11-30', '2026-12-03', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (74, 40, 1, 'October', '2026-10-30', '2026-11-02', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (75, 41, 1, 'November', '2026-11-06', '2026-11-09', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (76, 41, 1, 'October', '2026-10-06', '2026-10-08', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (77, 42, 1, 'November', '2026-11-21', '2026-11-24', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (78, 42, 1, 'October', '2026-10-21', '2026-10-24', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (79, 43, 1, 'November', '2026-11-27', '2026-11-30', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (80, 43, 1, 'October', '2026-10-27', '2026-10-27', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (81, 44, 1, 'October', '2026-10-23', '2026-10-25', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (82, 44, 1, 'September', '2026-09-23', '2026-09-24', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (83, 45, 1, 'November', '2026-11-17', '2026-11-20', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (84, 45, 1, 'October', '2026-10-17', '2026-10-17', 'transfer', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (85, 46, 1, 'November', '2026-11-08', '2026-11-08', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (86, 46, 1, 'October', '2026-10-08', '2026-10-08', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (87, 47, 1, 'October', '2026-10-14', '2026-10-15', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (88, 47, 1, 'September', '2026-09-14', '2026-09-16', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (89, 48, 1, 'November', '2026-11-28', '2026-11-30', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (90, 48, 1, 'October', '2026-10-28', '2026-10-30', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (91, 49, 1, 'November', '2026-11-19', '2026-11-19', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (92, 49, 1, 'October', '2026-10-19', '2026-10-22', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (93, 50, 1, 'November', '2026-11-12', '2026-11-14', 'cash', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (94, 50, 1, 'October', '2026-10-12', '2026-10-14', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (95, 51, 1, 'November', '2026-11-24', '2026-11-27', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (96, 51, 1, 'October', '2026-10-24', '2026-10-25', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (97, 52, 1, 'November', '2026-11-15', '2026-11-17', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (98, 52, 1, 'October', '2026-10-15', '2026-10-17', 'card', 4900);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (99, 53, 2, 'Feb 2026 to Feb 2027', '2026-02-08', '2026-02-08', 'cash', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (100, 54, 2, 'Jul 2026 to Jul 2027', '2026-07-16', '2026-07-18', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (101, 55, 2, 'Dec 2025 to Dec 2026', '2025-12-25', '2025-12-25', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (102, 56, 2, 'Apr 2026 to Apr 2027', '2026-04-29', '2026-05-01', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (103, 57, 2, 'May 2026 to May 2027', '2026-05-22', '2026-05-23', 'cash', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (104, 58, 2, 'Dec 2025 to Dec 2026', '2025-12-18', '2025-12-18', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (105, 59, 2, 'Sep 2026 to Aug 2027', '2026-09-01', '2026-09-03', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (106, 60, 2, 'Mar 2026 to Mar 2027', '2026-03-11', '2026-03-14', 'transfer', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (107, 61, 2, 'Jul 2026 to Jul 2027', '2026-07-04', '2026-07-05', 'cash', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (108, 62, 2, 'Jan 2026 to Jan 2027', '2026-01-22', '2026-01-25', 'card', 49980);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (109, 63, 3, 'November', '2026-11-25', '2026-11-26', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (110, 63, 3, 'October', '2026-10-25', '2026-10-28', 'transfer', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (111, 64, 3, 'November', '2026-11-02', '2026-11-05', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (112, 64, 3, 'October', '2026-10-02', '2026-10-03', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (113, 65, 3, 'November', '2026-11-19', '2026-11-19', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (114, 65, 3, 'October', '2026-10-19', '2026-10-20', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (115, 66, 3, 'November', '2026-11-13', '2026-11-14', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (116, 66, 3, 'October', '2026-10-13', '2026-10-15', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (117, 67, 3, 'November', '2026-11-27', '2026-11-30', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (118, 67, 3, 'October', '2026-10-27', '2026-10-28', 'transfer', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (119, 68, 3, 'November', '2026-11-09', '2026-11-11', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (120, 68, 3, 'October', '2026-10-09', '2026-10-10', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (121, 69, 3, 'November', '2026-11-24', '2026-11-25', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (122, 69, 3, 'October', '2026-10-24', '2026-10-26', 'cash', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (123, 70, 3, 'November', '2026-11-16', '2026-11-18', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (124, 70, 3, 'October', '2026-10-16', '2026-10-18', 'card', 3500);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (125, 71, 4, '10-Visit Pack', '2026-10-24', '2026-10-24', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (126, 72, 4, '10-Visit Pack', '2026-10-03', '2026-10-03', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (127, 73, 4, '10-Visit Pack', '2026-11-21', '2026-11-21', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (128, 74, 4, '10-Visit Pack', '2026-05-17', '2026-05-17', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (129, 75, 4, '10-Visit Pack', '2026-10-17', '2026-10-17', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (130, 76, 4, '10-Visit Pack', '2026-11-08', '2026-11-08', 'transfer', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (131, 77, 4, '10-Visit Pack', '2026-10-31', '2026-10-31', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (132, 78, 4, '10-Visit Pack', '2026-11-15', '2026-11-15', 'card', 13000);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (133, 79, 5, 'Day Pass', '2026-11-30', '2026-11-30', 'card', 1800);
INSERT INTO public.payments (id, member_id, plan_id, ref, due_on, paid_on, method, amount_cents) VALUES (134, 80, 5, 'Day Pass', '2026-11-23', '2026-11-23', 'transfer', 1800);


--
-- Data for Name: plans; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (1, 'Monthly Unlimited', 'monthly', 4900, 0, NULL, NULL, 'Unlimited visits, charged once a month.', NULL);
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (2, 'Annual Unlimited', 'annual', 4900, 15, NULL, NULL, '12 months at the monthly price with 15% off, paid at once.', NULL);
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (3, 'Student Monthly', 'monthly', 3500, 0, NULL, NULL, 'Unlimited visits with a valid student ID, checked each semester.', NULL);
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (4, '10-Visit Pack', 'pack', 13000, 0, 10, 6, 'Each check-in uses one visit. Valid for 6 months after the purchase.', NULL);
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (5, 'Day Pass', 'pack', 1800, 0, 1, NULL, 'One visit on the day it is sold.', NULL);
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (6, 'Founders Monthly', 'monthly', 2900, 0, NULL, NULL, 'Sold until 2022. The members who have it keep it; it cannot be sold.', '2022-12-31 18:00:00+00');
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (7, 'Founders Annual', 'Annual', 2900, 15, NULL, NULL, 'The yearly plan of the first members, sold until 2022.', '2022-12-31 18:00:00+00');
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (8, 'Corporate Annual', 'yearly', 4500, 15, NULL, NULL, 'Sold through employers until the middle of 2024.', '2024-06-30 18:00:00+00');
INSERT INTO public.plans (id, name, kind, price_cents, discount_percent, visits, valid_months, description, archived_at) VALUES (9, 'Family Annual', 'ANNUAL ', 7900, 15, NULL, NULL, 'One yearly plan for a household of up to four, sold until January 2025.', '2025-01-31 18:00:00+00');


--
-- Data for Name: visits; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Name: denied_checkins_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.denied_checkins_id_seq', 3, true);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.knex_migrations_id_seq', 4, true);


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.knex_migrations_lock_index_seq', 1, true);


--
-- Name: locations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.locations_id_seq', 3, true);


--
-- Name: members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.members_id_seq', 80, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payments_id_seq', 134, true);


--
-- Name: plans_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.plans_id_seq', 9, true);


--
-- Name: visits_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.visits_id_seq', 8227, true);


--
-- Name: denied_checkins denied_checkins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denied_checkins
    ADD CONSTRAINT denied_checkins_pkey PRIMARY KEY (id);


--
-- Name: knex_migrations_lock knex_migrations_lock_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations_lock
    ADD CONSTRAINT knex_migrations_lock_pkey PRIMARY KEY (index);


--
-- Name: knex_migrations knex_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations
    ADD CONSTRAINT knex_migrations_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: plans plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.plans
    ADD CONSTRAINT plans_pkey PRIMARY KEY (id);


--
-- Name: visits visits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visits
    ADD CONSTRAINT visits_pkey PRIMARY KEY (id);


--
-- Name: denied_checkins_location_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX denied_checkins_location_idx ON public.denied_checkins USING btree (loc_id, at);


--
-- Name: members_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX members_email_key ON public.members USING btree (lower(email));


--
-- Name: members_key_tag_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX members_key_tag_key ON public.members USING btree (key_tag);


--
-- Name: payments_member_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_member_idx ON public.payments USING btree (member_id, due_on);


--
-- Name: visits_location_day_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX visits_location_day_idx ON public.visits USING btree (loc_id, day);


--
-- Name: visits_member_day_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX visits_member_day_idx ON public.visits USING btree (member_id, day);


--
-- Name: denied_checkins denied_checkins_loc_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denied_checkins
    ADD CONSTRAINT denied_checkins_loc_id_foreign FOREIGN KEY (loc_id) REFERENCES public.locations(id);


--
-- Name: denied_checkins denied_checkins_member_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denied_checkins
    ADD CONSTRAINT denied_checkins_member_id_foreign FOREIGN KEY (member_id) REFERENCES public.members(id);


--
-- Name: members members_loc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_loc_id_fkey FOREIGN KEY (loc_id) REFERENCES public.locations(id);


--
-- Name: members members_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id);


--
-- Name: payments payments_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.members(id);


--
-- Name: payments payments_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id);


--
-- Name: visits visits_loc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visits
    ADD CONSTRAINT visits_loc_id_fkey FOREIGN KEY (loc_id) REFERENCES public.locations(id);


--
-- Name: visits visits_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visits
    ADD CONSTRAINT visits_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.members(id);


--
-- PostgreSQL database dump complete
--
