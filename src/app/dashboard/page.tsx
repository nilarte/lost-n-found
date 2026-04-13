import { getSession } from "@/lib/auth/session";
import Link from "next/link";
import PostList from "@/components/PostList";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <div className="space-x-4">
            <Link
              href="/inbox"
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Inbox
            </Link>
            <Link
              href="/posts/new"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Create Post
            </Link>
            <form action="/api/auth/logout" method="POST" className="inline">
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <p className="text-gray-700">Welcome back, <span className="font-semibold">{session.username}</span>!</p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Items</h2>
          <PostList currentUserId={session.userId} />
        </div>
      </div>
    </div>
  );
}
