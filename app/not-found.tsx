import Link from "next/link";
import Brand from "@/components/brand";

export default function NotFound() {
  return (
    <main id="content" className="grid justify-items-center content-center text-center min-h-svh gap-6 p-6">
      <Brand />
      <h1 className="text-4xl">Page not found</h1>
      <p>Check the link or ask the person who shared it for a new one.</p>
      <Link href="/" className="btn">
        Back to home
      </Link>
    </main>
  );
}
