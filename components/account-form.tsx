"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, GoogleLogo } from "@phosphor-icons/react";
import { signIn, signUp, requestPasswordReset, resetPassword } from "@/lib/auth-client";
import Brand from "./brand";
import { useToast } from "./toast-provider";
import "./account.css";

const titles = {
  login: "Welcome back",
  join: "Create your page",
  recover: "Forgot your password?",
  reset: "Set a new password",
};
const actions = {
  login: "Sign in",
  join: "Create account",
  recover: "Send reset link",
  reset: "Update password",
};

export default function AccountForm({
  mode,
  googleEnabled,
  token,
}: {
  mode: keyof typeof titles;
  googleEnabled?: boolean;
  token?: string;
}) {
  const [busy, setBusy] = useState<"google" | "email" | null>(null);
  const [sent, setSent] = useState("");
  const [error, setError] = useState({ name: "", message: "" });
  const router = useRouter();
  const toast = useToast();
  const reset = mode === "reset";
  const join = mode === "join";
  const login = mode === "login";
  const expired = reset && !token;

  function report(name: string, message: string) {
    setError({ name, message });
    document.getElementById(name)?.focus();
  }

  async function google() {
    setBusy("google");
    try {
      const result = await signIn.social({ provider: "google", callbackURL: "/dashboard" });
      if (!result.error) return;
      report("google", result.error.message || "Couldn’t sign in with Google.");
    } catch {
      report("google", "Check your connection and try again.");
    }
    setBusy(null);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) || "");
    const name = value("name").trim();
    const email = value("email").trim();
    const password = value("password");
    for (const input of form.querySelectorAll("input")) {
      if (!input.checkValidity()) return report(input.name, input.validationMessage);
      if (input.name === "name" && !name) return report("name", "Enter a display name.");
    }
    if (reset && password !== value("confirm")) return report("confirm", "Passwords don’t match.");
    setBusy("email");
    setError({ name: "", message: "" });
    const callbackURL = "/dashboard";
    try {
      const result = join
        ? await signUp.email({ name, email, password, callbackURL })
        : login
          ? await signIn.email({ email, password, callbackURL })
          : reset
            ? await resetPassword({ newPassword: password, token })
            : await requestPasswordReset({ email, redirectTo: window.location.origin + "/reset-password" });
      if (result.error) {
        report(
          reset || login ? "password" : "email",
          result.error.message || "Please check your details and try again.",
        );
      } else if (join || login) {
        router.push(callbackURL);
        return;
      } else if (reset) {
        toast.success("Password updated", "Sign in with your new password.");
        router.push("/sign-in");
        return;
      } else {
        setSent(email);
      }
    } catch {
      report(reset ? "password" : "email", "Check your connection and try again.");
    }
    setBusy(null);
  }

  const warning = (name: string) =>
    error.name === name && (
      <p className="account-error" id="account-error">
        {error.message}
      </p>
    );
  function field(name: string, label: string, type: string, autoComplete: string, placeholder: string) {
    const invalid = error.name === name;
    return (
      <div>
        <div className="field-head">
          <label htmlFor={name}>{label}</label>
          {login && type === "password" && <Link href="/forgot-password">Forgot password?</Link>}
        </div>
        <input
          id={name}
          name={name}
          type={type}
          autoComplete={autoComplete}
          className="field"
          required
          autoCapitalize={name === "name" ? "words" : "none"}
          spellCheck={false}
          placeholder={placeholder}
          minLength={type === "password" && !login ? 8 : undefined}
          aria-invalid={invalid}
          aria-describedby={invalid ? "account-error" : undefined}
        />
        {warning(name)}
      </div>
    );
  }
  return (
    <main className="account" id="content">
      <Brand />
      <div className="panel">
        <h1>{sent ? "Check your inbox" : expired ? "This link has expired" : titles[mode]}</h1>
        {sent ? (
          <p role="status">
            If an account exists for <strong>{sent}</strong>, we’ll send a link that expires in one hour.
          </p>
        ) : expired ? (
          <>
            <p>Reset links work once and expire after an hour.</p>
            <Link className="btn" href="/forgot-password">
              Request a new link
            </Link>
          </>
        ) : (
          <>
            {mode === "recover" && <p>Enter your email to get a password reset link.</p>}
            {googleEnabled && (
              <>
                <button id="google" className="btn secondary" disabled={!!busy} onClick={google}>
                  {busy === "google" ? <span className="spinner" /> : <GoogleLogo weight="bold" />} Continue
                  with Google
                </button>
                {warning("google")}
                <div className="or">or</div>
              </>
            )}
            <form noValidate onSubmit={submit} aria-live="polite">
              {join && field("name", "Full name", "text", "name", "Selam Bekele…")}
              {!reset && field("email", "Email", "email", "email", "you@example.com…")}
              {mode !== "recover" &&
                field(
                  "password",
                  reset ? "New password" : "Password",
                  "password",
                  login ? "current-password" : "new-password",
                  login ? "Your password…" : "At least 8 characters…",
                )}
              {reset && field("confirm", "Confirm password", "password", "new-password", "Repeat password…")}
              <button type="submit" className="btn" disabled={!!busy}>
                {actions[mode]}
                {busy === "email" ? <span className="spinner" /> : <ArrowRight />}
              </button>
            </form>
          </>
        )}
      </div>
      <p>
        {login ? (
          <>
            New to Doxa Socials? <Link href="/sign-up">Create your page</Link>
          </>
        ) : (
          <>
            {join && "Already have an account? "}
            <Link href="/sign-in">Sign in</Link>
          </>
        )}
      </p>
    </main>
  );
}
