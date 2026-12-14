import { readSession } from "@/lib/session";
import { getProfileById, requireAdmin } from "@/lib/matching";

export async function requireUser() {
  const session = await readSession();
  if (!session) {
    return { error: "Unauthorized", status: 401 as const };
  }
  const supabase = requireAdmin();
  const profile = await getProfileById(supabase, session.sub);
  if (!profile) {
    return { error: "Profile not found", status: 401 as const };
  }
  return { session, profile, supabase };
}