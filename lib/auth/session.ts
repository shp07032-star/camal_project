import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function currentUser() {
  try {
    const supabase = await createClient();
    // Validate against Auth, never trust getSession().user or a supplied user ID.
    const { data, error } = await supabase.auth.getUser();
    const unavailable = Boolean(error && error.name !== "AuthSessionMissingError" && (!error.status || error.status >= 500));
    return { user: data.user, unavailable };
  } catch {
    return { user: null, unavailable: true };
  }
}
