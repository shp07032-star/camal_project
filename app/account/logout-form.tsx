"use client";

import { useActionState } from "react";
import { signOut } from "./actions";

export function LogoutForm() {
  const [state, action, pending] = useActionState(signOut, { message: "" });
  return (
    <form action={action} className="mt-6 space-y-3">
      <button disabled={pending} className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-60">
        {pending ? "로그아웃 중…" : "로그아웃"}
      </button>
      {state.message && <p role="alert" className="text-red-700">{state.message}</p>}
    </form>
  );
}
