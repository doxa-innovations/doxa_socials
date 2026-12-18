import { useEffect, useState } from "react";
import type { Profile } from "@/lib/schema";

// Serialise writes. Cancelling an in-flight request does not cancel a database update.
export function useProfileSave(
  draft: Pick<Profile, "links" | "displayName" | "photoUrl">,
  uploading: boolean,
) {
  const payload = JSON.stringify({
    displayName: draft.displayName.trim(),
    photoUrl: draft.photoUrl || null,
    links: Object.fromEntries(Object.entries(draft.links).map(([key, value]) => [key, value.trim()])),
  });
  const [saved, setSaved] = useState(payload);
  const [failed, setFailed] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = saved !== payload || saving || uploading;

  useEffect(() => {
    if (saved === payload || failed === payload || uploading || saving) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        const response = await fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });
        if (!response.ok) throw new Error();
        setFailed("");
        setSaved(payload);
      } catch {
        setFailed(payload);
      } finally {
        setSaving(false);
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [payload, saved, uploading, saving, failed]);

  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return { dirty, failed: failed === payload && dirty, retry: () => setFailed("") };
}
