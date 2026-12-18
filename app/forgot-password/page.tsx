import AccountForm from "@/components/account-form";
export const metadata = { title: "Forgot password" };
export default function ForgotPassword() {
  return <AccountForm mode="recover" />;
}
