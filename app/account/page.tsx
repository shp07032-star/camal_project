import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { LogoutForm } from "./logout-form";

export default function AccountPage() {
  return (
    <main lang="ko" className="flex min-h-screen items-start justify-center bg-zinc-50 px-4 py-16 text-zinc-950">
      <section className="w-full max-w-md rounded border border-zinc-200 bg-white p-6">
        <Suspense fallback={<p role="status">로그인 상태 확인 중…</p>}>
          <AccountContent />
        </Suspense>
      </section>
    </main>
  );
}

async function AccountContent() {
  const { user, unavailable } = await currentUser();
  if (unavailable) {
    return <><h1 className="text-2xl font-semibold">로그인 상태 확인</h1><p role="alert" className="mt-4">로그인 서비스에 연결하지 못했어요. 잠시 후 새로고침해 주세요.</p></>;
  }
  if (!user) redirect("/login?error=session-expired&next=%2Faccount");
  return (
    <>
      <h1 className="text-2xl font-semibold">로그인 완료</h1>
      <p className="mt-4 break-all">{user.email}</p>
      <p className="mt-2 text-zinc-600">로그인한 상태예요.</p>
      <LogoutForm />
    </>
  );
}
