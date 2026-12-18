import { getPlatformById } from "@/lib/platforms";

export default function PlatformIcon({ id, size = 21 }: { id: string; size?: number }) {
  const platform = getPlatformById(id);
  if (!platform) return null;
  return (
    <svg width={size} height={size} aria-hidden="true" fill="currentColor" style={{ flexShrink: 0 }}>
      <use href={`/platforms.svg#${id}`} />
    </svg>
  );
}
