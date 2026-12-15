"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/redirect";

export type LoginState = { status: "idle" | "sent" | "error"; message: string };

export async function sendLoginLink(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNext(formData.get("next"));
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "올바른 이메일 주소를 입력해 주세요." };
  }

  try {
    // Next Server Actions also enforce Origin/Host matching for this POST.
    const origin = (await headers()).get("origin");
    if (!origin || !["http:", "https:"].includes(new URL(origin).protocol)) {
      return { status: "error", message: "로그인 화면을 새로고침하고 다시 시도해 주세요." };
    }
    const callback = new URL("/auth/callback", origin);
    callback.searchParams.set("next", next);
    const supabase = await createClient(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callback.toString(), shouldCreateUser: true },
    });
    if (error) {
      if (error.status === 429 || error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
        return { status: "error", message: "메일 발송 요청이 많아요. 잠시 후 다시 시도해 주세요." };
      }
      return { status: "error", message: "로그인 메일을 보내지 못했어요. 이메일 주소를 확인하고 다시 시도해 주세요." };
    }
    return { status: "sent", message: "로그인 링크를 보냈어요. 이메일을 확인해 주세요." };
  } catch {
    return { status: "error", message: "로그인 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
