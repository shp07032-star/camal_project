-- S1 uses Supabase-managed auth.users(id, email) and auth.sessions.
-- Supabase Auth alone creates users, verifies email and manages sessions.
-- The application reads only auth.getUser() for the current authenticated user.
-- No public user/profile/session table, token copy, trigger or custom auth-schema
-- RLS policy belongs to S1. Profiles and group permissions belong to later slices.
--
-- This intentionally read-only migration verifies the managed RLS boundary.
-- Do not recreate/alter auth.users, auth.sessions, their ownership or policies.
-- If a check fails, stop and inspect the project's Auth configuration rather than
-- granting anon/authenticated access or changing a managed table to force success.

do $s1$
declare
  managed_table text;
  api_role text;
  operation text;
begin
  foreach managed_table in array array['auth.users', 'auth.sessions'] loop
    if to_regclass(managed_table) is null then
      raise exception 'S1: Supabase Auth managed table % is missing', managed_table;
    end if;

    if not (select relrowsecurity from pg_class where oid = to_regclass(managed_table)) then
      raise exception 'S1: Expected managed RLS protection on %. Inspect Supabase Auth configuration.', managed_table;
    end if;

    foreach api_role in array array['anon', 'authenticated'] loop
      foreach operation in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
        if has_table_privilege(api_role, managed_table, operation) then
          raise exception 'S1: Unexpected direct % privilege for % on %', operation, api_role, managed_table;
        end if;
      end loop;
    end loop;
  end loop;
end;
$s1$;
