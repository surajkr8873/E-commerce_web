import type { User } from "@supabase/supabase-js";
import type { Profile } from "./types";
import { createSupabaseServerClient } from "./supabase/server";

export async function getCurrentUser(): Promise<{ user: User | null; profile: Profile | null }> {
  const supabase = createSupabaseServerClient();
  if (!supabase) return { user: null, profile: null };

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, profile: null };

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return {
      user,
      profile:
        (profile as Profile | null) ??
        ({
          id: user.id,
          email: user.email ?? "",
          full_name: (user.user_metadata?.full_name as string) ?? null,
          phone: null,
          avatar_url: (user.user_metadata?.avatar_url as string) ?? null,
          role: "customer",
          created_at: user.created_at,
          updated_at: user.created_at,
        } satisfies Profile),
    };
  } catch {
    return { user: null, profile: null };
  }
}

export function isAdmin(profile: Profile | null) {
  return profile?.role === "admin";
}
