import { getSession } from "@/lib/auth/session";
import Link from "next/link";
import Inbox from "@/components/Inbox";

export default async function InboxPage() {
  const session = await getSession();

  if (!session) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Inbox</h1>
          <Link
            href="/dashboard"
            className="text-indigo-600 hover:text-indigo-900 font-medium"
          >
            Back to Dashboard
          </Link>
        </div>

        <Inbox currentUserId={session.userId} />
      </div>
    </div>
  );
}
