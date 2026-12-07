import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

export function Profile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      await api.users.updateMe({
        name,
        phone,
        password: password || undefined,
        currentPassword: password ? currentPassword : undefined,
      });
      await refreshUser();
      setPassword("");
      setCurrentPassword("");
      setMessage("Profile updated");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Update failed";
      setMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Your profile</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        {message && <p className="form-note">{message}</p>}
        <label>
          Email
          <input value={user?.email ?? ""} disabled />
        </label>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Phone
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </label>
        <label>
          Current password (required to change password)
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </label>
        <label>
          New password (leave blank to keep current)
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
