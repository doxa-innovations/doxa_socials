"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, DownloadSimple, QrCode, ShareNetwork, X } from "@phosphor-icons/react";
import QRCode from "qrcode";
import "./share.css";

function track(kind: "download" | "copy_link") {
  void fetch("/api/qr-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind }),
    keepalive: true,
  }).catch(() => {});
}

export default function SharePage({
  pagePath,
  variant = "public",
}: {
  pagePath: string;
  variant?: "dashboard" | "public" | "demo";
}) {
  const dashboard = variant === "dashboard";
  const demo = variant === "demo";
  const title = demo ? "Share this demo" : "Share page";
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setUrl(new URL(pagePath, window.location.origin).href);
  }, [pagePath]);

  async function open() {
    setMessage("");
    modal.current?.showModal();
    try {
      setQr(await QRCode.toDataURL(url, { width: 1024, margin: 4, errorCorrectionLevel: "M" }));
    } catch {
      setMessage("Couldn’t generate a code. You can still copy the link.");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
      if (dashboard) track("copy_link");
    } catch {
      input.current?.select();
      setMessage("Select and copy the link above.");
    }
  }

  return (
    <>
      <button
        onClick={open}
        disabled={!url}
        aria-haspopup="dialog"
        className={dashboard ? "btn" : demo ? "action" : "icon-button panel"}
        aria-label={title}
      >
        {dashboard || demo ? (
          <>
            <QrCode /> {title}
          </>
        ) : (
          <ShareNetwork />
        )}
      </button>
      <dialog className="panel share" ref={modal} aria-labelledby="share-title">
        <div className="dialog-head">
          <h2 id="share-title">{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={() => modal.current?.close()}>
            <X />
          </button>
        </div>
        {qr && (
          <img
            src={qr}
            alt={demo ? "QR code for this demo" : "QR code for this profile"}
            width="240"
            height="240"
          />
        )}
        <input
          ref={input}
          aria-label="Public link"
          type="url"
          className="field"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
        <div className="share-actions">
          <button className="btn" onClick={copy}>
            {message === "Link copied" ? <Check /> : <Copy />} Copy link
          </button>
          {qr && (
            <a
              className="btn secondary"
              href={qr}
              download="doxa-qr.png"
              onClick={() => dashboard && track("download")}
            >
              <DownloadSimple /> Download PNG
            </a>
          )}
        </div>
        <p role="status">{message}</p>
      </dialog>
    </>
  );
}
