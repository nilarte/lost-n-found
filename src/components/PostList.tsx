"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

type Post = {
  id: string;
  title: string;
  description: string;
  type: "LOST" | "FOUND";
  category: string;
  location: string;
  photoUrl: string | null;
  createdAt: string;
  authorId: string;
  author: {
    username: string;
  };
};

export default function PostList({ currentUserId }: { currentUserId: string }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "LOST" | "FOUND">("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.append("q", search);
        if (typeFilter !== "ALL") queryParams.append("type", typeFilter);

        const res = await fetch(`/api/posts?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts);
        }
      } catch (error) {
        console.error("Failed to fetch posts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchPosts, 300);
    return () => clearTimeout(debounceTimer);
  }, [search, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search by title, location, category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900 border p-2"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as "ALL" | "LOST" | "FOUND")}
          className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900 border p-2"
        >
          <option value="ALL">All Posts</option>
          <option value="LOST">Lost Items</option>
          <option value="FOUND">Found Items</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No posts found.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <div key={post.id} className="bg-white overflow-hidden shadow rounded-lg flex flex-col">
              {post.photoUrl ? (
                <div className="relative h-48 w-full bg-gray-200">
                  <Image
                    src={post.photoUrl}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-48 w-full bg-gray-100 flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      post.type === "LOST" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
                    }`}
                  >
                    {post.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">{post.title}</h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">{post.description}</p>

                <div className="mt-auto space-y-2 text-sm text-gray-500 mb-4">
                  <div><span className="font-medium text-gray-700">Location:</span> {post.location}</div>
                  <div><span className="font-medium text-gray-700">Category:</span> {post.category}</div>
                  <div><span className="font-medium text-gray-700">Posted by:</span> {post.author.username}</div>
                </div>

                {post.authorId !== currentUserId && (
                  <Link
                    href={`/messages/new?to=${post.authorId}&post=${post.id}`}
                    className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                  >
                    Message {post.author.username}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
