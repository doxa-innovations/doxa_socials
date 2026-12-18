import AccountForm from "@/components/account-form";
export const metadata = { title: "Reset password" };
export default async function ResetPassword({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  return <AccountForm mode="reset" token={error ? undefined : token} />;
}
