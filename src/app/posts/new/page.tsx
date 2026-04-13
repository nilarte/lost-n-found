import PostForm from "@/components/PostForm";
import Link from "next/link";

export default function NewPostPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Create a Post</h1>
          <Link href="/dashboard" className="text-indigo-600 hover:text-indigo-900">
            Back to Dashboard
          </Link>
        </div>
        <PostForm />
      </div>
    </div>
  );
}
