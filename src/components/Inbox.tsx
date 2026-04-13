"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Message = {
  id: string;
  content: string;
  createdAt: string;
  senderId: string;
  receiverId: string;
  sender: { username: string; id: string };
  receiver: { username: string; id: string };
};

export default function Inbox({ currentUserId }: { currentUserId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch("/api/messages");
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);

  if (isLoading) {
    return <div className="text-center py-8 text-gray-500">Loading messages...</div>;
  }

  if (messages.length === 0) {
    return <div className="text-center py-8 text-gray-500 bg-white rounded-lg shadow p-6">Your inbox is empty.</div>;
  }

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {messages.map((message) => {
          const isReceived = message.receiverId === currentUserId;
          const otherUser = isReceived ? message.sender : message.receiver;

          return (
            <li key={message.id}>
              <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-indigo-600 truncate">
                    {isReceived ? `From: ${otherUser.username}` : `To: ${otherUser.username}`}
                  </p>
                  <div className="ml-2 flex-shrink-0 flex">
                    <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      {message.content}
                    </p>
                  </div>
                  {isReceived && (
                    <div className="mt-2 flex items-center text-sm sm:mt-0">
                      <Link
                        href={`/messages/new?to=${otherUser.id}`}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                      >
                        Reply
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
