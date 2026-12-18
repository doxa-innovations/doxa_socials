"use client";

import { useState } from "react";
import { Check, Plus, QrCode, CursorClick, SlidersHorizontal } from "@phosphor-icons/react";
import SharePage from "./qr-preview";
import ProfileCard from "./profile-card";
import PlatformIcon from "./platform-icon";
import { getPlatformById } from "@/lib/platforms";

const sample: Record<string, string> = {
  ig: "selam.photos",
  yt: "selamstudio",
  tg: "selamphotos",
  ws: "selam.example",
  tt: "selamstudio",
  em: "book@selam.example",
};
const stages = [
  {
    icon: SlidersHorizontal,
    title: "Pick your links",
    body: "Add a name and photo, then choose where people can find you. Try adding or removing a link on Selam’s sample page.",
  },
  {
    icon: QrCode,
    title: "Share your page",
    body: "Put the link in your bio or print the QR code on a business card. Change the links anytime. The same code keeps working.",
  },
  {
    icon: CursorClick,
    title: "See what people open",
    body: "Your dashboard counts unique clicks privately. Tap a link in the example to see how it counts your first visit.",
  },
];

export default function ProfileDemo() {
  const [links, setLinks] = useState<Record<string, string>>({
    ig: sample.ig,
    yt: sample.yt,
    tg: sample.tg,
    ws: sample.ws,
  });
  const [stage, setStage] = useState(0);
  const [clicked, setClicked] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  function visit(id: string) {
    setStage(2);
    const name = getPlatformById(id)?.name;
    setMessage(
      clicked.includes(id) ? `${name} already counted your visit.` : `${name} recorded one unique click.`,
    );
    if (!clicked.includes(id)) setClicked([...clicked, id]);
  }

  return (
    <section id="how" className="site-width demo">
      <div className="demo-content">
        <h2>One page you can change anytime.</h2>
        {stages.map(({ title, body, icon: Icon }, i) => (
          <div key={title} className="stage">
            <button
              aria-expanded={stage === i}
              aria-controls={`demo-${i}`}
              onClick={() => setStage(stage === i ? -1 : i)}
            >
              <Icon aria-hidden size={23} />
              {title}
            </button>
            <div id={`demo-${i}`} hidden={stage !== i}>
              <p>{body}</p>
              {i === 0 && (
                <div className="switches">
                  {Object.keys(sample).map((id) => (
                    <button
                      key={id}
                      aria-pressed={!!links[id]}
                      onClick={() => {
                        const next = { ...links };
                        if (next[id]) delete next[id];
                        else next[id] = sample[id];
                        setLinks(next);
                        setMessage("");
                      }}
                    >
                      <PlatformIcon id={id} size={16} />
                      {getPlatformById(id)?.name}
                      {links[id] ? <Check weight="bold" /> : <Plus />}
                    </button>
                  ))}
                </div>
              )}
              {i === 1 && <SharePage pagePath="/#how" variant="demo" />}
              {i === 2 && (
                <div className="counts">
                  {Object.keys(links).map((id) => (
                    <div key={id}>
                      <PlatformIcon id={id} size={18} />
                      {getPlatformById(id)?.name}
                      <strong>{clicked.includes(id) ? "1 click" : "0 clicks"}</strong>
                    </div>
                  ))}
                  <p role="status">{!Object.keys(links).length ? "Pick a link first." : message}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="demo-stage preview">
        <ProfileCard name="Selam Bekele" photo="/selam.webp" links={links} onSampleClick={visit} />
        {stage === 2 && message && <p className="mobile-result">{message}</p>}
      </div>
    </section>
  );
}
