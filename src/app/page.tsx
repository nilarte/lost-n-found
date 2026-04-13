import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
        Company Lost & Found
      </h1>
      <p className="mt-6 text-lg leading-8 text-gray-600">
        A community-driven platform to help you find what you&apos;ve lost, or return what you&apos;ve found.
      </p>
      <div className="mt-10 flex items-center justify-center gap-x-6">
        <Link
          href="/login"
          className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Sign in
        </Link>
        <Link href="/signup" className="text-sm font-semibold leading-6 text-gray-900">
          Sign up <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
