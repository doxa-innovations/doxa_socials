import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordProfileView } from "@/lib/profile-views";
import { profile } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import SharePage from "@/components/qr-preview";
import ProfileCard from "@/components/profile-card";
import Brand from "@/components/brand";
import { cache } from "react";

const findProfile = cache((publicId: string) =>
  db.query.profile.findFirst({
    where: eq(profile.publicId, publicId),
  }),
);

export async function generateMetadata({ params }: { params: Promise<{ publicId: string }> }) {
  const page = await findProfile((await params).publicId);
  return { title: page?.displayName || "Social profile" };
}

export default async function UserPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;

  const userProfile = await findProfile(publicId);
  if (!userProfile) {
    notFound();
  }

  const requestHeaders = await headers();
  const session = await auth.api.getSession({
    headers: requestHeaders,
  });

  const isOwner = session?.user.id === userProfile.userId;

  await recordProfileView({
    profileUserId: userProfile.userId,
    headers: requestHeaders,
    isOwner,
  });

  return (
    <div className="profile-page">
      <header>
        <Brand />
        <div>
          {isOwner && (
            <Link href="/dashboard" className="action">
              Edit page
            </Link>
          )}
          <SharePage pagePath={`/u/${publicId}`} />
        </div>
      </header>
      <main id="content">
        <ProfileCard
          name={userProfile.displayName}
          photo={userProfile.photoUrl}
          links={userProfile.links}
          publicId={publicId}
        />
      </main>
      <footer>
        <Link href={isOwner ? "/dashboard" : "/"} className="action">
          {isOwner ? "Open dashboard" : "Create your own page"}
        </Link>
        <div>
          <a className="action" href="https://doxaplc.com">
            Made by Doxa Innovations
          </a>
        </div>
      </footer>
    </div>
  );
}
