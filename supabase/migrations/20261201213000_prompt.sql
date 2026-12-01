-- Admins can edit the classification prompt; each classification records the prompt it ran with.
alter table team_settings add column prompt text not null
  default 'Is this image a hot dog? Cartoons and drawings count; corn dogs do not.';
alter table team_settings alter column prompt drop default;
alter table classifications add column prompt text;
