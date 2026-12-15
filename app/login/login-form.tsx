"use client";

import { useActionState, useState } from "react";
import { sendLoginLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle", message: "" };

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, action, pending] = useActionState(sendLoginLink, initialState);
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="space-y-2">
        <label htmlFor="email" className="block font-medium">이메일</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
          className="w-full rounded border border-zinc-400 bg-white px-3 py-2 focus:outline-2 focus:outline-offset-2 focus:outline-zinc-700"
          placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} disabled={pending} />
      </div>
      <button type="submit" disabled={pending}
        className="w-full rounded bg-zinc-900 px-4 py-3 font-medium text-white disabled:opacity-60">
        {pending ? "로그인 링크 보내는 중…" : state.status === "sent" ? "로그인 링크 다시 보내기" : "로그인 링크 받기"}
      </button>
      <div aria-live="polite" aria-atomic="true">
        {state.message && <p role={state.status === "error" ? "alert" : "status"}
          className={state.status === "error" ? "text-red-700" : "text-green-800"}>{state.message}</p>}
      </div>
      {state.status === "sent" && <p className="text-sm text-zinc-600">스팸함도 확인해 주세요. 링크는 요청한 브라우저에서 열어 주세요. 다시 보낼 때는 잠시 기다려 주세요.</p>}
    </form>
  );
}
