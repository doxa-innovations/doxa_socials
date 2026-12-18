"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowClockwise,
  ArrowUpRight,
  Check,
  LockSimple,
  PaperPlaneTilt,
  Phone,
} from "@phosphor-icons/react";
import { getPlatformById } from "@/lib/platforms";
import PlatformIcon from "./platform-icon";

function useExample<T extends { id: string }>(section: string, choices: T[]) {
  const params = useSearchParams();
  const selected = choices.find((item) => item.id === params.get(section)) ?? choices[0];
  function select(item: T) {
    const url = new URL(window.location.href);
    url.searchParams.set(section, item.id);
    url.hash = section;
    window.history.replaceState(null, "", url);
  }
  return [selected, select] as const;
}

const formats = [
  { id: "card", name: "Business card", copy: "Selam Bekele", caption: "Photographer" },
  { id: "pass", name: "Event badge", copy: "Selam Bekele", caption: "Guest speaker" },
  { id: "label", name: "Sticker", copy: "See the photos", caption: "Selam Studio" },
];

export function PrintedCode() {
  const [format, setFormat] = useExample("print", formats);
  return (
    <section id="print" className="site-width story print-story">
      <div className="story-copy">
        <h2>Print it once. Keep it current.</h2>
        <p>
          Download your QR code as a high-resolution PNG. Even if you change your handle or move to a new
          website, every copy still leads to your page.
        </p>
        <div className="switches" role="group" aria-label="Example print format">
          {formats.map((item) => (
            <button key={item.id} aria-pressed={item === format} onClick={() => setFormat(item)}>
              {item.name}
            </button>
          ))}
        </div>
        <a className="action" href="#how">
          Open the page behind this code <ArrowUpRight />
        </a>
      </div>
      <div className="print-desk" aria-hidden="true">
        <div key={format.id} className={`printing ${format.id}`}>
          <span className="paper-edges" />
          <div className="paper-face">
            <div>
              <strong>{format.copy}</strong>
              <small>{format.caption}</small>
            </div>
            <img alt="" width="148" height="148" loading="lazy" src="/demo-qr.svg" />
          </div>
        </div>
      </div>
    </section>
  );
}

const examples = [
  {
    type: "Musician",
    id: "music",
    name: "Liya Solomon",
    title: "Play the new single.",
    text: "Give listeners a choice of streaming services and a place to watch your latest live session.",
    links: ["sp", "am", "yt", "ig"],
  },
  {
    type: "Café",
    id: "cafe",
    name: "Buna House",
    title: "Take the menu home.",
    text: "Put your menu, photos and phone number on a table sign. Guests can call ahead for their next order.",
    links: ["ws", "ig", "ph", "wa"],
  },
  {
    type: "Developer",
    id: "dev",
    name: "Yonatan Abebe",
    title: "Show the work behind your résumé.",
    text: "Let a recruiter go straight from your projects to the source code, your work history or a new email.",
    links: ["gh", "li", "ws", "em"],
  },
];

function Artwork({ kind }: { kind: string }) {
  return (
    <div className={`artwork ${kind}`} aria-hidden="true">
      {kind === "music" && (
        <>
          <div className="vinyl" />
          <div className="sleeve">
            <span>Liya Solomon</span>
            <svg viewBox="0 0 240 164" fill="none" stroke="currentColor" strokeWidth="1.6">
              {Array.from({ length: 34 }, (_, i) => (
                <path
                  key={i}
                  d={`M-2 ${74 + i * 2.7} Q52 ${68 - i * 2} 120 ${70 + i * 2.6} T244 ${i * 3}`}
                />
              ))}
            </svg>
            <strong>After Rain</strong>
          </div>
        </>
      )}
      {kind === "cafe" && (
        <div className="saucer">
          <div className="coffee">
            <div />
          </div>
        </div>
      )}
      {kind === "dev" && (
        <div className="keyboard">
          <span>⌘</span>
          <span>&lt;/&gt;</span>
          <span>↵</span>
        </div>
      )}
    </div>
  );
}

export function Examples() {
  const [current, setCurrent] = useExample("examples", examples);
  return (
    <section id="examples" className="showcase">
      <div className="site-width">
        <h2>What would you share?</h2>
        <div className="switches" role="group" aria-label="Sample profiles">
          {examples.map((item) => (
            <button key={item.id} aria-pressed={current === item} onClick={() => setCurrent(item)}>
              {item.type}
            </button>
          ))}
        </div>
        <div className="example" aria-live="polite">
          <Artwork key={current.id} kind={current.id} />
          <div key={current.name}>
            <p>{current.name}</p>
            <h3>{current.title}</h3>
            <p>{current.text}</p>
            <ul>
              {current.links.map((id) => (
                <li key={id}>
                  <PlatformIcon id={id} size={19} />
                  {getPlatformById(id)?.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const contacts = [
  {
    id: "tg",
    title: "Message on Telegram",
    label: "Telegram",
    message: "Hi Selam! Are you free to take portraits on Saturday?",
  },
  {
    id: "em",
    title: "Send an email",
    label: "Email",
    message: "Could you send your rates for a half-day shoot?",
  },
  { id: "ph", title: "Call the studio", label: "Phone", message: "Calling…" },
];

export function Contact() {
  const [current, setCurrent] = useExample("contact", contacts);
  return (
    <section className="site-width story contact-story" id="contact">
      <div className="story-copy">
        <h2>One tap starts a conversation.</h2>
        <p>
          People can call you, start a chat or write an email from your page. Choose which contact details
          to make public. Visitors can open your page without a Socials account.
        </p>
        <div role="group" aria-label="Preview contact options" className="contact-list">
          {contacts.map((item) => (
            <button key={item.id} onClick={() => setCurrent(item)} aria-pressed={item === current}>
              <PlatformIcon id={item.id} size={22} />
              {item.title}
              <ArrowUpRight aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <div className="contact-demo" aria-live="polite">
        <div className="handset">
          <div className="earpiece" />
          <img width="104" height="104" loading="lazy" src="/selam.webp" alt="" />
          <strong>Selam Bekele</strong>
          <div className="conversation" key={current.id}>
            <span>
              <PlatformIcon id={current.id} size={16} />
              {current.label}
            </span>
            {current.id === "em" && <small>book@selam.example</small>}
            {current.id === "ph" ? (
              <div className="call">
                <Phone weight="fill" size={26} />
                {current.message}
              </div>
            ) : (
              <div className="bubble">
                {current.message}
                <PaperPlaneTilt weight="fill" size={18} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const counts = [
  ["ig", 124],
  ["tg", 76],
  ["ws", 55],
  ["em", 28],
] as const;

export function Clicks() {
  const [visits, setVisits] = useState<string[]>([]);
  const [result, setResult] = useState("");
  function visit(id: string) {
    const name = getPlatformById(id)?.name;
    if (visits.includes(id)) {
      setResult(`${name} stays the same. This visitor already opened it.`);
    } else {
      setVisits([...visits, id]);
      setResult(`One new ${name} click. Try the same link again.`);
    }
  }
  return (
    <section className="site-width story click-story" id="clicks">
      <div className="story-copy">
        <h2>See which links get the most clicks.</h2>
        <p>
          Check the counts beside your links in the dashboard. Each IP address counts once per platform,
          even after repeat visits. Your own clicks while signed in stay out of the totals.
        </p>
        <div className="private-note">
          <LockSimple size={19} />
          Click counts stay off your public page.
        </div>
      </div>
      <div className="report panel">
        <div>
          <strong>Sample clicks</strong>
          <button
            className="action"
            onClick={() => {
              setVisits([]);
              setResult("Sample reset. Choose a link to try again.");
            }}
          >
            <ArrowClockwise /> Reset
          </button>
        </div>
        {counts.map(([id, start]) => {
          const clicked = visits.includes(id);
          const total = start + Number(clicked);
          return (
            <button key={id} className="click-row" onClick={() => visit(id)}>
              <PlatformIcon id={id} size={23} />
              <span>{getPlatformById(id)?.name}</span>
              <span className="click-track">
                <span style={{ transform: `scaleX(${total / 125})` }} />
              </span>
              <b key={total}>{total}</b>
              {clicked ? <Check aria-hidden /> : <ArrowUpRight aria-hidden />}
            </button>
          );
        })}
        <p role="status">{result || "Choose a link to simulate a visitor’s first click."}</p>
      </div>
    </section>
  );
}
