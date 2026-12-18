import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { getAdminOverview, type DailyPoint } from "@/lib/admin-analytics";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Brand from "@/components/brand";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin analytics",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // 404 rather than 403 Unnamed a non-admin can't even confirm this route exists.
  if (!session || !isAdminEmail(session.user.email)) {
    notFound();
  }

  const overview = await getAdminOverview();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <header className="flex justify-between items-center py-5">
        <Brand />
        <Link href="/dashboard" className="btn secondary">
          Dashboard
        </Link>
      </header>
      <main id="content" className="space-y-8">
        <div className="pt-6">
          <h1 className="text-4xl mb-2">Admin analytics</h1>
          <p>{session.user.email}</p>
        </div>
        <section>
          <SectionLabel>Accounts</SectionLabel>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatTile label="Total accounts" value={overview.totalAccounts} />
            <StatTile label="Active users" value={overview.activeUsers30d} hint="Last 30 days" />
            <StatTile label="New accounts" value={overview.newAccounts7d} hint="Last 7 days" />
            <StatTile label="New accounts" value={overview.newAccounts30d} hint="Last 30 days" />
          </div>
        </section>

        <section>
          <SectionLabel>QR codes</SectionLabel>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatTile label="QR codes issued" value={overview.qrIssued} hint="One per account" />
            <StatTile
              label="Profiles with links"
              value={overview.profilesWithLinks}
              hint="At least one handle"
            />
            <StatTile label="QR downloads" value={overview.qrDownloads} />
            <StatTile label="Link copies" value={overview.qrCopies} />
          </div>
        </section>

        <section>
          <SectionLabel>Reads &amp; engagement</SectionLabel>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatTile label="Profile views" value={overview.totalViews} hint="Every scan or visit" />
            <StatTile label="Unique visitors" value={overview.uniqueVisitors} hint="Distinct IP hashes" />
            <StatTile label="Social link clicks" value={overview.socialClicks} hint="Unique per visitor" />
            <StatTile
              label="Views per profile"
              value={
                overview.qrIssued > 0 ? Math.round((overview.totalViews / overview.qrIssued) * 10) / 10 : 0
              }
              hint="Average"
            />
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <SectionLabel>Last 14 days</SectionLabel>
          <ActivityStrip daily={overview.daily} />
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel overflow-hidden p-5 sm:p-6">
            <SectionLabel>Recent signups</SectionLabel>
            {overview.recentSignups.length === 0 ? (
              <EmptyState>No accounts yet.</EmptyState>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {overview.recentSignups.map((signup) => (
                  <li key={signup.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{signup.name || "Unnamed"}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{signup.email}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs font-bold">{formatDate(signup.createdAt)}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {signup.linkCount} link{signup.linkCount === 1 ? "" : "s"} · {signup.views} view
                        {signup.views === 1 ? "" : "s"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel overflow-hidden p-5 sm:p-6">
            <SectionLabel>Top profiles by views</SectionLabel>
            {overview.topProfiles.length === 0 ? (
              <EmptyState>No profile views recorded yet.</EmptyState>
            ) : (
              <ul className="divide-y divide-[var(--line)]">
                {overview.topProfiles.map((item, index) => (
                  <li key={item.publicId} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-5 shrink-0 text-sm font-extrabold text-secondary">{index + 1}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{item.displayName || "Unnamed"}</p>
                        <Link
                          href={`/u/${item.publicId}`}
                          className="truncate text-xs text-[var(--muted)] hover:underline"
                        >
                          /u/{item.publicId.slice(0, 8)}
                        </Link>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold">{item.views}</p>
                      <p className="text-xs text-[var(--muted)]">{item.uniqueVisitors} unique</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <p className="pb-4 text-center text-xs text-[var(--muted)]">
          Admin access only. All dates are in UTC.
        </p>
      </main>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-xl font-semibold">{children}</h2>;
}

function StatTile({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="panel min-w-0 p-4 sm:p-5">
      <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-[var(--ink)]">{value.toLocaleString()}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--edge)] bg-[var(--wash)] py-8 text-center text-sm text-[var(--muted)]">
      {children}
    </div>
  );
}

function ActivityStrip({ daily }: { daily: DailyPoint[] }) {
  const peak = Math.max(1, ...daily.map((point) => Math.max(point.views, point.signups)));

  return (
    <div>
      <div className="flex items-end gap-1.5 sm:gap-2">
        {daily.map((point) => (
          <div key={point.day} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div className="flex h-28 w-full items-end justify-center gap-[2px]">
              <Bar
                height={(point.views / peak) * 100}
                className="bg-[var(--ink)]"
                title={`${point.day}: ${point.views} view${point.views === 1 ? "" : "s"}`}
              />
              <Bar
                height={(point.signups / peak) * 100}
                className="bg-[var(--edge)]"
                title={`${point.day}: ${point.signups} signup${point.signups === 1 ? "" : "s"}`}
              />
            </div>
            <span className="text-xs text-[var(--muted)]">{point.day.slice(8)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[var(--ink)]" /> Profile views
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[var(--edge)]" /> Signups
        </span>
      </div>
    </div>
  );
}

function Bar({ height, className, title }: { height: number; className: string; title: string }) {
  return (
    <div
      role="img"
      aria-label={title}
      title={title}
      className={`w-1/2 rounded-t-sm ${className}`}
      style={{ height: `${Math.max(height, height > 0 ? 4 : 2)}%`, opacity: height > 0 ? 1 : 0.25 }}
    />
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
