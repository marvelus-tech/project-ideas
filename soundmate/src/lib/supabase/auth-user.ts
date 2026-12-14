import { randomBytes } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Stable internal email for Supabase Auth rows keyed to profile.id */
export function profileAuthEmail(profileId: string) {
  return `profile+${profileId}@auth.samesies.internal`;
}

/** Ensure auth.users.id matches profiles.id for RLS (auth.uid()). */
export async function ensureSupabaseAuthUser(
  admin: SupabaseClient,
  profileId: string,
  displayName: string,
) {
  const email = profileAuthEmail(profileId);
  const password = randomBytes(32).toString("base64url");

  const { data: existing } = await admin.auth.admin.getUserById(profileId);

  if (existing?.user) {
    const { error } = await admin.auth.admin.updateUserById(profileId, {
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    });
    if (error) throw error;
  } else {
    const { error } = await admin.auth.admin.createUser({
      id: profileId,
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    });
    if (error) {
      const { error: updateErr } = await admin.auth.admin.updateUserById(
        profileId,
        { password, email_confirm: true },
      );
      if (updateErr) throw updateErr;
    }
  }

  const signIn = await admin.auth.signInWithPassword({
    email,
    password,
  });

  if (signIn.error || !signIn.data.session) {
    throw signIn.error ?? new Error("Could not create Supabase session");
  }

  return {
    access_token: signIn.data.session.access_token,
    refresh_token: signIn.data.session.refresh_token,
    expires_in: signIn.data.session.expires_in ?? 3600,
  };
}