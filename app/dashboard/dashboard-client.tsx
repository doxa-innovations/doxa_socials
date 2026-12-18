"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CursorClick,
  Eye,
  LinkSimple,
  PencilSimple,
  SignOut,
  Trash,
  X,
} from "@phosphor-icons/react";
import { PLATFORMS } from "@/lib/platforms";
import type { Profile } from "@/lib/schema";
import { signOut } from "@/lib/auth-client";
import Brand from "@/components/brand";
import PlatformIcon from "@/components/platform-icon";
import PlatformPicker from "@/components/platform-picker";
import ProfileCard, { Portrait } from "@/components/profile-card";
import SharePage from "@/components/qr-preview";
import { useToast } from "@/components/toast-provider";
import { useProfileSave } from "./use-profile-save";
import "./dashboard.css";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
type Props = {
  initialProfile: Profile;
  user: { name: string };
  clickCountsByPlatform: Record<string, number>;
  isAdmin: boolean;
};

export default function DashboardClient({ initialProfile, user, clickCountsByPlatform, isAdmin }: Props) {
  const [displayName, setDisplayName] = useState(initialProfile.displayName ?? user.name);
  const [photoUrl, setPhotoUrl] = useState(initialProfile.photoUrl || "");
  const [links, setLinks] = useState(initialProfile.links);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const preview = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const { dirty, failed, retry } = useProfileSave({ displayName, photoUrl, links }, uploadingPhoto);
  const active = PLATFORMS.filter((p) => p.id in links);
  const viewLink = (
    <a className="action" href={`/u/${initialProfile.publicId}`} target="_blank" rel="noopener noreferrer">
      View page <ArrowUpRight />
    </a>
  );
  const card = <ProfileCard name={displayName} photo={photoUrl} links={links} />;

  function addLink(id: string) {
    setLinks((current) => ({ ...current, [id]: "" }));
    requestAnimationFrame(() => document.getElementById(`handle-${id}`)?.focus());
  }

  async function logout() {
    if (dirty) {
      toast.info(
        "Changes are still pending",
        failed ? "Retry saving before signing out." : "Wait for your changes to save, then sign out.",
      );
      return;
    }
    setLeaving(true);
    try {
      const result = await signOut();
      if (result.error) throw new Error();
      window.location.assign("/");
    } catch {
      toast.error("Couldn’t sign out", "Please try again.");
      setLeaving(false);
    }
  }

  const openPhotoPicker = () => {
    if (uploadingPhoto) return;
    fileInputRef.current?.click();
  };

  const handlePhotoSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Invalid file", "Please choose an image file.");
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      toast.error("Image too large", "Profile pictures must be 10 MB or smaller.");
      return;
    }

    setUploadingPhoto(true);

    try {
      const signRes = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: file.type,
          size: file.size,
        }),
      });

      const signPayload = await signRes.json().catch(() => null);

      if (!signRes.ok || !signPayload?.signedUrl || !signPayload?.publicUrl) {
        toast.error("Upload failed", signPayload?.error || "Could not start the upload.");
        return;
      }

      const uploadRes = await fetch(signPayload.signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadRes.ok) {
        toast.error("Upload failed", "The image could not be sent to storage.");
        return;
      }

      setPhotoUrl(signPayload.publicUrl);
      toast.success("Photo uploaded", "Your new picture saves automatically.");
    } catch (_err) {
      toast.error("Upload failed", "Something went wrong while uploading the image.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <>
      <header className="dash-header">
        <div className="dash-width">
          <Brand />
          <nav aria-label="Account">
            {isAdmin && (
              <a className="action" href="/admin">
                Admin
              </a>
            )}
            <button className="action" aria-label="Sign out" disabled={leaving} onClick={logout}>
              {leaving ? <span className="spinner" /> : <SignOut />} <span>Sign out</span>
            </button>
          </nav>
        </div>
      </header>
      <main className="dash-width" id="content">
        <div className="dash-heading">
          <div>
            <h1>My page</h1>
            <div className="save-status" role="status">
              {failed ? (
                <>
                  Couldn’t save. <button onClick={retry}>Try again</button>
                </>
              ) : dirty ? (
                <>
                  <span className="spinner" /> {uploadingPhoto ? "Uploading photo…" : "Saving…"}
                </>
              ) : (
                <>
                  <Check weight="bold" /> All changes saved
                </>
              )}
            </div>
          </div>
          <div className="dash-actions">
            <button
              className="btn secondary"
              aria-haspopup="dialog"
              onClick={() => preview.current?.showModal()}
            >
              <Eye /> Preview
            </button>
            <SharePage pagePath={`/u/${initialProfile.publicId}`} variant="dashboard" />
          </div>
        </div>
        <div className="editor">
          <div className="min-w-0">
            <section className="panel identity">
              <div className="photo-controls">
                <Portrait name={displayName} photo={photoUrl} />
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    name="photo"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    onChange={handlePhotoSelected}
                  />
                  <button className="action" disabled={uploadingPhoto} onClick={openPhotoPicker}>
                    {uploadingPhoto ? <span className="spinner" /> : <PencilSimple />}{" "}
                    {photoUrl ? "Change photo…" : "Upload photo…"}
                  </button>
                  {photoUrl && (
                    <button
                      className="icon-button"
                      disabled={uploadingPhoto}
                      aria-label="Remove photo"
                      onClick={() => {
                        if (confirm("Remove this photo from your profile?")) setPhotoUrl("");
                      }}
                    >
                      <Trash />
                    </button>
                  )}
                  <p>Up to 10&nbsp;MB</p>
                </div>
              </div>
              <label>
                Display name
                <input
                  className="field"
                  name="displayName"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Selam Bekele…"
                />
              </label>
            </section>
            <div className="link-heading">
              <h2>
                Links <span>{active.length}</span>
              </h2>
              <PlatformPicker onAdd={addLink} links={links} />
            </div>
            {!active.length && (
              <div className="empty-links">
                <LinkSimple size={30} aria-hidden />
                <h3>Add your first link</h3>
                <p>Choose a social account, website or contact method with “Add link”.</p>
              </div>
            )}
            {active.map((p) => {
              const clicks = clickCountsByPlatform[p.id] ?? 0;
              return (
                <div className="panel link-edit" key={p.id}>
                  <PlatformIcon id={p.id} size={26} />
                  <div>
                    <label htmlFor={`handle-${p.id}`}>{p.name}</label>
                    <input
                      id={`handle-${p.id}`}
                      name={p.id}
                      className="field"
                      value={links[p.id]}
                      autoComplete="off"
                      inputMode={
                        p.id === "ph"
                          ? "tel"
                          : p.id === "em"
                            ? "email"
                            : ["ws", "lk"].includes(p.id)
                              ? "url"
                              : "text"
                      }
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder={`${p.ph}…`}
                      onChange={(e) => setLinks({ ...links, [p.id]: e.target.value })}
                    />
                    <p>
                      {links[p.id].trim() ? (
                        <>
                          <CursorClick aria-hidden /> {clicks.toLocaleString()} unique{" "}
                          {clicks === 1 ? "click" : "clicks"}
                        </>
                      ) : (
                        "Hidden until you add a value"
                      )}
                    </p>
                  </div>
                  <button
                    className="icon-button"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => {
                      if (links[p.id].trim() && !confirm(`Remove ${p.name} from your page?`)) return;
                      const next = { ...links };
                      delete next[p.id];
                      setLinks(next);
                      document.querySelector<HTMLButtonElement>(".link-heading button")?.focus();
                    }}
                  >
                    <Trash />
                  </button>
                </div>
              );
            })}
            {!!active.length && (
              <p className="click-note">Only you see these counts. Your own clicks are excluded.</p>
            )}
          </div>
          <aside className="preview">
            <div>
              <h2>Live preview</h2>
              {viewLink}
            </div>
            {card}
          </aside>
        </div>
        <dialog ref={preview} className="panel preview" aria-label="Live preview">
          <div className="dialog-head">
            {viewLink}
            <button
              className="icon-button"
              onClick={() => preview.current?.close()}
              aria-label="Close preview"
            >
              <X />
            </button>
          </div>
          {card}
        </dialog>
      </main>
    </>
  );
}
