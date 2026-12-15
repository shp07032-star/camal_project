"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function signOut(): Promise<{ message: string }> {
  try {
    const supabase = await createClient(true);
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error && error.name !== "AuthSessionMissingError") {
      return { message: "로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요." };
    }
  } catch {
    return { message: "로그아웃 서비스에 연결하지 못했어요. 다시 시도해 주세요." };
  }
  revalidatePath("/", "layout");
  redirect("/login?notice=signed-out");
}
