"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MagnifyingGlass, Plus, X } from "@phosphor-icons/react";
import { PLATFORMS, matchesPlatformSearch } from "@/lib/platforms";
import PlatformIcon from "./platform-icon";
import "./share.css";

type Props = { links?: Record<string, string>; onAdd?: (id: string) => void };

export default function PlatformPicker({ links = {}, onAdd }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const pageSize = 20;
  const [start, setStart] = useState(0);
  function show(offset: number) {
    setStart(offset);
    modal.current?.scrollTo(0, 0);
  }
  const available = PLATFORMS.filter((p) => !(p.id in links) && matchesPlatformSearch(p, search));
  function filter(value: string) {
    setSearch(value);
    show(0);
  }

  return (
    <>
      <button
        className={onAdd ? "btn" : "action"}
        aria-haspopup="dialog"
        onClick={() => {
          filter("");
          modal.current?.showModal();
          modal.current?.querySelector("input")?.focus();
        }}
      >
        {onAdd ? (
          <>
            <Plus weight="bold" />
            Add link
          </>
        ) : (
          <>
            All {PLATFORMS.length} platforms <ArrowRight />
          </>
        )}
      </button>
      <dialog className="panel picker" ref={modal} aria-labelledby="picker-title">
        <div className="picker-top">
          <div className="dialog-head">
            <h2 id="picker-title">{onAdd ? "Add a link" : "Supported platforms"}</h2>
            <button className="icon-button" aria-label="Close" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          <label className="find-platform">
            <MagnifyingGlass size={20} aria-hidden />
            <input
              type="search"
              className="field"
              name="platform"
              autoComplete="off"
              placeholder="Search platforms…"
              aria-label="Search platforms"
              value={search}
              onChange={(e) => filter(e.target.value)}
            />
          </label>
          <div className="paging">
            <p role="status">
              {available.length
                ? `${start + 1} to ${Math.min(start + pageSize, available.length)} of ${available.length}`
                : "No matches. Try another name or clear your search."}
            </p>
            {available.length > pageSize && (
              <div>
                <button
                  disabled={!start}
                  className="icon-button"
                  aria-label="Previous platforms"
                  onClick={() => show(start - pageSize)}
                >
                  <ArrowLeft />
                </button>
                <button
                  disabled={start + pageSize >= available.length}
                  className="icon-button"
                  aria-label="Next platforms"
                  onClick={() => show(start + pageSize)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="picker-results">
          {available.slice(start, start + pageSize).map((p) => {
            const item = (
              <>
                <PlatformIcon id={p.id} />
                {p.name}
              </>
            );
            return onAdd ? (
              <button
                key={p.id}
                onClick={() => {
                  modal.current?.close();
                  onAdd(p.id);
                }}
              >
                {item}
                <Plus aria-hidden />
              </button>
            ) : (
              <div key={p.id}>{item}</div>
            );
          })}
        </div>
      </dialog>
    </>
  );
}
