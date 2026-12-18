import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { displayHandle, PLATFORMS } from "@/lib/platforms";
import PlatformIcon from "./platform-icon";
import "./profile.css";

export function Portrait({
  name,
  photo,
  lazy = false,
}: {
  name: string;
  photo?: string | null;
  lazy?: boolean;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
  return (
    <span className="portrait" aria-hidden>
      {initials || "?"}
      {photo && (
        <img
          src={photo}
          loading={lazy ? "lazy" : "eager"}
          width="104"
          height="104"
          alt=""
          referrerPolicy="no-referrer"
        />
      )}
    </span>
  );
}

type Props = {
  name: string;
  photo?: string | null;
  links: Record<string, string>;
  publicId?: string;
  onSampleClick?: (id: string) => void;
};

export default function ProfileCard({ name, photo, links, publicId, onSampleClick }: Props) {
  const visible = PLATFORMS.filter((p) => links[p.id]?.trim());
  const Heading = publicId ? "h1" : "h3";
  return (
    <div className="profile">
      <Portrait name={name} photo={photo} lazy={!!onSampleClick} />
      <Heading dir="auto">{name.trim() || "My socials"}</Heading>
      <div className="destinations">
        {visible.map((p) => {
          const contents = (
            <>
              <PlatformIcon id={p.id} size={25} />
              <span>
                <strong>{p.name}</strong>
                <small dir="auto">{displayHandle(p, links[p.id].trim())}</small>
              </span>
              <ArrowUpRight aria-hidden size={19} />
            </>
          );
          if (onSampleClick)
            return (
              <button key={p.id} onClick={() => onSampleClick(p.id)}>
                {contents}
              </button>
            );
          if (!publicId) return <div key={p.id}>{contents}</div>;
          return (
            <a key={p.id} href={`/u/${publicId}/${p.id}`} target="_blank" rel="noopener noreferrer">
              {contents}
            </a>
          );
        })}
        {!visible.length && <p>{publicId ? "No public links yet." : "Your links will appear here."}</p>}
      </div>
    </div>
  );
}
