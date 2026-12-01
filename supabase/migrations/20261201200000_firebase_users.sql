-- Users now come from Firebase Auth (Google sign-in) instead of an anonymous cookie.
alter table classifications alter column user_id type text;
alter table classifications alter column feedback_by type text;
alter table classifications add column user_name text not null;
alter table classifications add column user_email text not null;
alter table classifications add column feedback_by_name text;
