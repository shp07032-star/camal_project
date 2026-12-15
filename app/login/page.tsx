import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/redirect";
import { currentUser } from "@/lib/auth/session";
import { LoginForm } from "./login-form";

type Search = Promise<{ next?: string | string[]; error?: string; notice?: string }>;

export default function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <main lang="ko" className="flex min-h-screen items-start justify-center bg-zinc-50 px-4 py-16 text-zinc-950">
      <section className="w-full max-w-md rounded border border-zinc-200 bg-white p-6">
        <h1 className="text-2xl font-semibold">로그인</h1>
        <p className="mt-2 text-zinc-600">이메일로 받은 링크를 열면 로그인돼요.</p>
        <Suspense fallback={<p className="mt-6" role="status">로그인 상태 확인 중…</p>}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function LoginContent({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const { user, unavailable } = await currentUser();
  if (user && !params.error) redirect(next);
  return (
    <>
      {params.error === "link-expired" && <p role="alert" className="mt-4 text-red-700">로그인 링크가 만료되었거나 이미 사용됐어요. 새 링크를 요청해 주세요.</p>}
      {params.error === "session-expired" && <p role="status" className="mt-4 text-zinc-700">로그인이 필요하거나 로그인 상태가 만료됐어요. 다시 로그인해 주세요.</p>}
      {params.notice === "signed-out" && <p role="status" className="mt-4 text-zinc-700">로그아웃했어요.</p>}
      {unavailable && <p role="alert" className="mt-4 text-red-700">로그인 상태를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
      {user && <Link href="/account" prefetch={false} className="mt-4 block underline">현재 로그인 상태 확인하기</Link>}
      <LoginForm next={next} />
    </>
  );
}
