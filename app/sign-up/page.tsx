import { GOOGLE_ENABLED } from "@/lib/auth";
import AccountForm from "@/components/account-form";
export const metadata = { title: "Create your page" };

// Read the Google config per request, not at build time — otherwise adding the
// credentials in production would need a full rebuild before the button appears.
export const dynamic = "force-dynamic";

export default function SignUp() {
  return <AccountForm mode="join" googleEnabled={GOOGLE_ENABLED} />;
}
