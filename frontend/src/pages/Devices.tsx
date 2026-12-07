import { useEffect, useState, type FormEvent } from "react";
import type { Device } from "@adika-solar/shared";
import { api } from "../api/client";

export function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.devices
      .list()
      .then((res) => setDevices(res.data ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.devices.add({ name, location: location || undefined });
      setName("");
      setLocation("");
      load();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not add device";
      setError(message);
    }
  };

  return (
    <div>
      <h1>Devices</h1>

      <form className="inline-form" onSubmit={handleAdd}>
        <input
          placeholder="Device name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          placeholder="Location (optional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <button type="submit">Add device</button>
      </form>
      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>Loading…</p>
      ) : devices.length === 0 ? (
        <p>No devices yet. Link an integration or add one manually above.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th>Capacity</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d._id}>
                <td>{d.name}</td>
                <td>{d.location || "—"}</td>
                <td>{d.capacity_kw ? `${d.capacity_kw} kW` : "—"}</td>
                <td>{d.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
