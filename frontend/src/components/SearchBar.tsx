import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Device, Alert } from "@adika-solar/shared";
import { api } from "../api/client";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [devices, setDevices] = useState<Device[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDevices([]);
      setAlerts([]);
      setOpen(false);
      return;
    }

    const timeout = setTimeout(() => {
      api.search
        .search(trimmed)
        .then((res) => {
          setDevices(res.devices ?? []);
          setAlerts(res.alerts ?? []);
          setOpen(true);
        })
        .catch(() => {
          setDevices([]);
          setAlerts([]);
        });
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const goToDevices = () => {
    setOpen(false);
    navigate("/devices");
  };

  const goToAlerts = () => {
    setOpen(false);
    navigate("/alerts");
  };

  const hasResults = devices.length > 0 || alerts.length > 0;

  return (
    <div className="search-bar" ref={containerRef}>
      <input
        placeholder="Search devices, alerts…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.trim() && setOpen(true)}
      />
      {open && (
        <div className="search-dropdown">
          {!hasResults && <div className="search-empty">No matches</div>}
          {devices.length > 0 && (
            <div className="search-group">
              <div className="search-group-label">Devices</div>
              {devices.map((d) => (
                <button key={d._id} className="search-result" onClick={goToDevices}>
                  {d.name} {d.location ? `— ${d.location}` : ""}
                </button>
              ))}
            </div>
          )}
          {alerts.length > 0 && (
            <div className="search-group">
              <div className="search-group-label">Alerts</div>
              {alerts.map((a) => (
                <button key={a._id} className="search-result" onClick={goToAlerts}>
                  {a.alert_type} ({a.severity})
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
