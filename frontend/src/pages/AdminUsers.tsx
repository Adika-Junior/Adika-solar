import { useEffect, useState } from "react";
import type { User } from "@adika-solar/shared";
import { api } from "../api/client";

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = (searchTerm?: string) => {
    setLoading(true);
    api.users
      .list(searchTerm ? { search: searchTerm } : undefined)
      .then(setUsers)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(search || undefined);
  };

  const toggleStatus = async (u: User) => {
    await api.users.updateStatus(u.id, !u.is_active);
    load(search || undefined);
  };

  const handleDelete = async (u: User) => {
    if (!window.confirm(`Delete ${u.name} (${u.email})? This cannot be undone.`)) return;
    await api.users.remove(u.id);
    load(search || undefined);
  };

  if (loading) return <p>Loading…</p>;

  return (
    <div>
      <h1>Users</h1>
      <form className="inline-form" onSubmit={handleSearch}>
        <input
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Phone</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.phone}</td>
              <td>{u.is_active ? "active" : "inactive"}</td>
              <td>
                <button onClick={() => toggleStatus(u)}>Toggle active</button>
                <button onClick={() => handleDelete(u)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
