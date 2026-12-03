"use client";

import { useState } from "react";
import type { User } from "@/types/users";
import { users as initialUsers } from "@/lib/mock-data/users";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [search, setSearch] = useState("");

  // Filter users based on search term
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  // If no users match the search, show empty state
  if (filteredUsers.length === 0) {
    return (
      <div className="p-8 text-gray-500">
        <p>No users found. Try adjusting your search.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WORKSPACE / USER MANAGEMENT
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Users
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Manage your team members and their roles.
          </p>
        </div>
      </div>

      {/* Search bar */}
      <div className="mt-5 rounded-2xl border border-white/80 bg-white/80 p-4 shadow-lg shadow-slate-900/5 backdrop-blur sm:p-5">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search users..."
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* Users table */}
      <section className="mt-8 rounded-2xl border border-white/80 bg-white/85 p-3 shadow-lg shadow-slate-900/5 backdrop-blur sm:p-5">
        <div className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[42rem]">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-3">
                  Name
                </th>
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-3">
                  Email
                </th>
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-3">
                  Role
                </th>
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-3">
                  Status
                </th>
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-3">
                  Joined Date
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <span className="font-medium text-gray-800">{user.name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <a
                      href={`mailto:${user.email}`}
                      className="text-blue-600 underline hover:text-blue-800"
                    >
                      {user.email}
                    </a>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${user.role === "admin" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        user.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-500">{user.joinedAt}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}