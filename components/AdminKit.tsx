"use client";
import { useEffect, useState } from "react";

async function api(path: string, opts?: RequestInit) {
  const res = await fetch(path, { ...opts, headers: { "Content-Type": "application/json", ...(opts?.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any).error || "Save failed.");
  return data;
}

export function useCollection(name: string) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const base = `/api/admin/${name}`;
  async function load() {
    setLoading(true);
    try {
      const data = await api(base);
      setItems(Array.isArray(data) ? data : (data.items || []));
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, [base]);
  return { items, setItems, loading, msg, setMsg, base, load };
}

export async function saveItem(base: string, item: any) {
  if (!item.id) throw new Error("Missing id.");
  return api(`${base}/${encodeURIComponent(item.id)}`, { method: "PUT", body: JSON.stringify(item) });
}
