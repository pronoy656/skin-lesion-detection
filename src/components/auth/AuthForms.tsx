"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  MailCheck,
  PartyPopper,
  Phone,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  User,
  UserRound,
} from "lucide-react";
import { AuthHeading } from "@/components/auth/AuthShell";
import {
  Checkbox,
  GoogleButton,
  OrDivider,
  OtpInput,
  PasswordField,
  PasswordStrength,
  Segmented,
  SubmitButton,
  TextField,
  isBdPhone,
  isEmail,
  passwordChecks,
  readContact,
  rememberContact,
  useTx,
} from "@/components/auth/fields";
import { usePlatform } from "@/context/PlatformContext";
import { readPhoto } from "@/lib/photo";
import { cn } from "@/lib/utils";

/* This is a front-end flow: submits are simulated until a real auth backend is connected. */
const noopSubscribe = () => () => {};
const pause = (ms = 900) => new Promise((r) => setTimeout(r, ms));
type Method = "email" | "phone";
export type AuthRole = "patient" | "doctor";
const deskFor = (role: AuthRole) => (role === "doctor" ? "/dashboard/doctor" : "/dashboard/user");

const linkCls = "font-semibold text-[var(--primary)] underline-offset-4 hover:underline";

/* ───────────────────────── Login ───────────────────────── */
export function LoginForm({ initialRole = "patient" }: { initialRole?: AuthRole }) {
  const { tx } = useTx();
  const router = useRouter();
  const [role, setRole] = React.useState<AuthRole>(initialRole);
  const [method, setMethod] = React.useState<Method>("email");
  const [contact, setContact] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [errors, setErrors] = React.useState<{ contact?: string; password?: string }>({});
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (method === "email" && !isEmail(contact)) next.contact = tx("Enter a valid email address.", "সঠিক ইমেইল ঠিকানা দিন।");
    if (method === "phone" && !isBdPhone(contact)) next.contact = tx("Enter an 11-digit mobile number.", "১১ সংখ্যার মোবাইল নম্বর দিন।");
    if (method === "email" && password.length < 8) next.password = tx("Password must be at least 8 characters.", "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।");
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    await pause();
    if (method === "phone") {
      rememberContact(`+880 ${contact.replace(/^0/, "")}`);
      router.push(`/verify?flow=login&role=${role}`);
    } else {
      router.push(deskFor(role));
    }
  };

  return (
    <>
      <AuthHeading title={tx("Welcome back", "আবার স্বাগতম")} sub={role === "doctor" ? tx("Log in to review the cases waiting for you.", "আপনার অপেক্ষায় থাকা কেস দেখতে লগ ইন করুন।") : tx("Log in to see your skin history, body map and reports.", "আপনার ত্বকের ইতিহাস, বডি ম্যাপ ও রিপোর্ট দেখতে লগ ইন করুন।")} />

      <div className="mb-5">
        <Segmented
          value={role}
          onChange={setRole}
          options={[
            { value: "patient", label: tx("Patient", "রোগী"), icon: UserRound },
            { value: "doctor", label: tx("Doctor", "ডাক্তার"), icon: Stethoscope },
          ]}
        />
      </div>
      <GoogleButton label={tx("Continue with Google", "Google দিয়ে চালিয়ে যান")} />
      <div className="my-6">
        <OrDivider label={tx("or", "অথবা")} />
      </div>

      <form onSubmit={submit} noValidate className="space-y-5">
        <Segmented
          value={method}
          onChange={(m) => {
            setMethod(m);
            setContact("");
            setErrors({});
          }}
          options={[
            { value: "email", label: tx("Email", "ইমেইল"), icon: Mail },
            { value: "phone", label: tx("Phone", "মোবাইল"), icon: Phone },
          ]}
        />

        {method === "email" ? (
          <>
            <TextField
              label={tx("Email address", "ইমেইল ঠিকানা")}
              icon={Mail}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              error={errors.contact}
            />
            <PasswordField
              label={tx("Password", "পাসওয়ার্ড")}
              icon={KeyRound}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              hint={
                <Link href="/forgot-password" className="text-[13px] font-semibold text-[var(--primary)] hover:underline">
                  {tx("Forgot password?", "পাসওয়ার্ড ভুলে গেছেন?")}
                </Link>
              }
            />
          </>
        ) : (
          <TextField
            label={tx("Mobile number", "মোবাইল নম্বর")}
            icon={Phone}
            prefix="+880"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="01XXXXXXXXX"
            value={contact}
            onChange={(e) => setContact(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
            error={errors.contact}
          />
        )}

        {method === "email" && (
          <Checkbox checked={remember} onChange={setRemember}>
            {tx("Keep me signed in on this device", "এই ডিভাইসে লগ ইন রাখুন")}
          </Checkbox>
        )}

        <SubmitButton loading={loading}>
          {method === "email" ? tx("Log in", "লগ ইন করুন") : tx("Send code", "কোড পাঠান")}
          {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </SubmitButton>
      </form>

      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        {tx("New to DermaScan?", "DermaScan-এ নতুন?")}{" "}
        <Link href="/signup" className={linkCls}>
          {tx("Create an account", "অ্যাকাউন্ট খুলুন")}
        </Link>
      </p>
    </>
  );
}

/* ───────────────────────── Sign up ───────────────────────── */
export function SignupForm({ initialRole = "patient" }: { initialRole?: AuthRole }) {
  const { tx } = useTx();
  const router = useRouter();
  const [role, setRole] = React.useState<AuthRole>(initialRole);
  const [method, setMethod] = React.useState<Method>("email");
  const [name, setName] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [agree, setAgree] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = tx("Enter your full name.", "আপনার পুরো নাম লিখুন।");
    if (method === "email" && !isEmail(contact)) next.contact = tx("Enter a valid email address.", "সঠিক ইমেইল ঠিকানা দিন।");
    if (method === "phone" && !isBdPhone(contact)) next.contact = tx("Enter an 11-digit mobile number.", "১১ সংখ্যার মোবাইল নম্বর দিন।");
    if (!passwordChecks(password).every((c) => c.ok)) next.password = tx("Meet all three password rules.", "পাসওয়ার্ডের তিনটি শর্তই পূরণ করুন।");
    if (!agree) next.agree = tx("Please accept to continue.", "চালিয়ে যেতে সম্মতি দিন।");
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    await pause();
    rememberContact(method === "phone" ? `+880 ${contact.replace(/^0/, "")}` : contact.trim());
    router.push(`/verify?flow=signup&role=${role}`);
  };

  const roles = [
    { value: "patient" as const, icon: UserRound, t: tx("I want a skin check", "আমি স্কিন চেক করব"), s: tx("Personal account", "ব্যক্তিগত অ্যাকাউন্ট") },
    { value: "doctor" as const, icon: Stethoscope, t: tx("I'm a dermatologist", "আমি চর্মরোগ বিশেষজ্ঞ"), s: tx("Verified after review", "যাচাইয়ের পর সক্রিয়") },
  ];

  return (
    <>
      <StepDots current={0} />
      <AuthHeading title={tx("Create your account", "অ্যাকাউন্ট খুলুন")} sub={tx("Track every spot and share reports with a doctor when you choose.", "প্রতিটি দাগ ট্র্যাক করুন, আর চাইলে ডাক্তারের সাথে রিপোর্ট শেয়ার করুন।")} />

      <form onSubmit={submit} noValidate className="space-y-5">
        <div role="radiogroup" aria-label={tx("Account type", "অ্যাকাউন্টের ধরন")} className="grid grid-cols-2 gap-3">
          {roles.map((r) => {
            const on = role === r.value;
            return (
              <button
                key={r.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setRole(r.value)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
                  on
                    ? "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary-tint)_60%,var(--surface))] shadow-[0_0_0_4px_color-mix(in_srgb,var(--primary-bright)_14%,transparent)]"
                    : "border-[var(--line-strong)] bg-[var(--surface)] hover:border-[color-mix(in_srgb,var(--primary)_40%,var(--line-strong))]"
                )}
              >
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", on ? "bg-[var(--primary)] text-white" : "bg-[var(--surface-subtle)] text-[var(--ink-2)]")}>
                  <r.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{r.t}</span>
                  <span className="mt-1 block text-xs text-[var(--muted)]">{r.s}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-3.5 top-3.5 h-4 w-4 rounded-full border-2 transition-colors",
                    on ? "border-[var(--primary)] bg-[var(--primary)] shadow-[inset_0_0_0_2.5px_var(--surface)]" : "border-[var(--line-strong)]"
                  )}
                />
              </button>
            );
          })}
        </div>

        <TextField label={tx("Full name", "পুরো নাম")} icon={User} autoComplete="name" placeholder={tx("Your name", "আপনার নাম")} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />

        <div className="space-y-3">
          <Segmented
            value={method}
            onChange={(m) => {
              setMethod(m);
              setContact("");
            }}
            options={[
              { value: "email", label: tx("Email", "ইমেইল"), icon: Mail },
              { value: "phone", label: tx("Phone", "মোবাইল"), icon: Phone },
            ]}
          />
          {method === "email" ? (
            <TextField label={tx("Email address", "ইমেইল ঠিকানা")} icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={contact} onChange={(e) => setContact(e.target.value)} error={errors.contact} />
          ) : (
            <TextField
              label={tx("Mobile number", "মোবাইল নম্বর")}
              icon={Phone}
              prefix="+880"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="01XXXXXXXXX"
              value={contact}
              onChange={(e) => setContact(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
              error={errors.contact}
            />
          )}
        </div>

        <div className="space-y-3">
          <PasswordField label={tx("Password", "পাসওয়ার্ড")} icon={KeyRound} autoComplete="new-password" placeholder={tx("Create a password", "পাসওয়ার্ড তৈরি করুন")} value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <PasswordStrength value={password} />
        </div>

        <div className="space-y-1.5">
          <Checkbox checked={agree} onChange={setAgree}>
            {tx("I agree to the ", "আমি ")}
            <Link href="/privacy" className={linkCls}>
              {tx("Privacy Policy", "গোপনীয়তা নীতি")}
            </Link>
            {tx(" and understand results are guidance, not a diagnosis.", " মেনে নিচ্ছি এবং বুঝি যে ফলাফল শুধু নির্দেশনা, রোগ নির্ণয় নয়।")}
          </Checkbox>
          {errors.agree && <p className="pl-8 text-[13px] font-medium text-[#dc2626]">{errors.agree}</p>}
        </div>

        <SubmitButton loading={loading}>
          {tx("Create account", "অ্যাকাউন্ট তৈরি করুন")}
          {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </SubmitButton>
      </form>

      <div className="my-6">
        <OrDivider label={tx("or", "অথবা")} />
      </div>
      <GoogleButton label={tx("Sign up with Google", "Google দিয়ে সাইন আপ")} />

      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        {tx("Already have an account?", "আগে থেকেই অ্যাকাউন্ট আছে?")}{" "}
        <Link href="/login" className={linkCls}>
          {tx("Log in", "লগ ইন করুন")}
        </Link>
      </p>
    </>
  );
}

function StepDots({ current }: { current: number }) {
  const { bn, tx } = useTx();
  const steps = [tx("Account", "অ্যাকাউন্ট"), tx("Verify", "যাচাই"), tx("Start", "শুরু")];
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label={tx("Sign-up progress", "সাইন আপের ধাপ")}>
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              "flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors",
              i < current && "bg-[#e7f8ef] text-[#0f8a5f]",
              i === current && "bg-[var(--primary)] text-white shadow-[0_6px_16px_-6px_var(--glow)]",
              i > current && "bg-[var(--surface-subtle)] text-[var(--muted)]"
            )}
            aria-current={i === current ? "step" : undefined}
          >
            {i < current ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <span className="tabular-nums">{bn ? "১২৩"[i] : i + 1}</span>}
            {s}
          </span>
          {i < steps.length - 1 && <span className={cn("h-px flex-1", i < current ? "bg-[#16a34a]" : "bg-[var(--line-strong)]")} />}
        </li>
      ))}
    </ol>
  );
}

/* ───────────────────────── Forgot password ───────────────────────── */
export function ForgotForm() {
  const { tx } = useTx();
  const router = useRouter();
  const [method, setMethod] = React.useState<Method>("email");
  const [contact, setContact] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [loading, setLoading] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = method === "email" ? isEmail(contact) : isBdPhone(contact);
    setError(ok ? undefined : method === "email" ? tx("Enter a valid email address.", "সঠিক ইমেইল ঠিকানা দিন।") : tx("Enter an 11-digit mobile number.", "১১ সংখ্যার মোবাইল নম্বর দিন।"));
    if (!ok) return;
    setLoading(true);
    await pause();
    rememberContact(method === "phone" ? `+880 ${contact.replace(/^0/, "")}` : contact.trim());
    router.push("/verify?flow=reset");
  };

  return (
    <>
      <AuthHeading
        icon={<KeyRound className="h-6 w-6" aria-hidden="true" />}
        title={tx("Forgot your password?", "পাসওয়ার্ড ভুলে গেছেন?")}
        sub={tx("No problem. We'll send a 6-digit code to reset it.", "চিন্তা নেই। রিসেট করতে আমরা একটি ৬ সংখ্যার কোড পাঠাব।")}
      />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Segmented
          value={method}
          onChange={(m) => {
            setMethod(m);
            setContact("");
            setError(undefined);
          }}
          options={[
            { value: "email", label: tx("Email", "ইমেইল"), icon: Mail },
            { value: "phone", label: tx("Phone", "মোবাইল"), icon: Phone },
          ]}
        />
        {method === "email" ? (
          <TextField label={tx("Email address", "ইমেইল ঠিকানা")} icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={contact} onChange={(e) => setContact(e.target.value)} error={error} />
        ) : (
          <TextField
            label={tx("Mobile number", "মোবাইল নম্বর")}
            icon={Phone}
            prefix="+880"
            type="tel"
            inputMode="numeric"
            placeholder="01XXXXXXXXX"
            value={contact}
            onChange={(e) => setContact(e.target.value.replace(/[^\d]/g, "").slice(0, 11))}
            error={error}
          />
        )}
        <SubmitButton loading={loading}>
          {tx("Send reset code", "রিসেট কোড পাঠান")}
          {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </SubmitButton>
      </form>
      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        {tx("Remembered it?", "মনে পড়েছে?")}{" "}
        <Link href="/login" className={linkCls}>
          {tx("Back to log in", "লগ ইনে ফিরে যান")}
        </Link>
      </p>
    </>
  );
}

/* ───────────────────────── Verify code ───────────────────────── */
export function VerifyForm({ flow, role = "patient" }: { flow: "login" | "signup" | "reset"; role?: AuthRole }) {
  const { bn, tx } = useTx();
  const router = useRouter();
  const [code, setCode] = React.useState("");
  // read after hydration: the server has no sessionStorage
  const contact = React.useSyncExternalStore(noopSubscribe, readContact, () => "");
  const [error, setError] = React.useState<string>();
  const [loading, setLoading] = React.useState(false);
  const [seconds, setSeconds] = React.useState(30);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (code.length < 6) {
      setError(tx("Enter all 6 digits.", "৬টি সংখ্যাই দিন।"));
      return;
    }
    setError(undefined);
    setLoading(true);
    await pause(1000);
    if (flow === "reset") router.push("/reset-password");
    else if (flow === "login") router.push(deskFor(role));
    else {
      setLoading(false);
      setDone(true);
    }
  };

  if (done) return role === "doctor" ? <DoctorSignupDone /> : <SignupDone />;

  const toBn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  const back = flow === "signup" ? "/signup" : flow === "reset" ? "/forgot-password" : "/login";

  return (
    <>
      {flow === "signup" && <StepDots current={1} />}
      <AuthHeading
        icon={<MailCheck className="h-6 w-6" aria-hidden="true" />}
        title={tx("Enter the code", "কোডটি দিন")}
        sub={
          <>
            {tx("We sent a 6-digit code to ", "৬ সংখ্যার একটি কোড পাঠানো হয়েছে ")}
            <span className="font-semibold text-[var(--ink)]">{contact || tx("your email or phone", "আপনার ইমেইল বা ফোনে")}</span>
            {tx(".", "।")}{" "}
            <Link href={back} className={linkCls}>
              {tx("Change", "বদলান")}
            </Link>
          </>
        }
      />
      <form onSubmit={submit} noValidate className="space-y-6">
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError(undefined);
          }}
          error={!!error}
        />
        {error && <p className="-mt-3 text-[13px] font-medium text-[#dc2626]">{error}</p>}
        <SubmitButton loading={loading}>
          {tx("Verify", "যাচাই করুন")}
          {!loading && <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-center justify-between rounded-2xl bg-[var(--surface-subtle)] px-4 py-3 text-sm">
        <span className="text-[var(--muted)]">{tx("Didn't get it?", "কোড পাননি?")}</span>
        {seconds > 0 ? (
          <span className="font-medium tabular-nums text-[var(--ink-2)]">
            {tx(`Resend in 0:${String(seconds).padStart(2, "0")}`, `${toBn(seconds)} সেকেন্ড পর আবার পাঠান`)}
          </span>
        ) : (
          <button type="button" onClick={() => setSeconds(30)} className="cursor-pointer font-semibold text-[var(--primary)] hover:underline">
            {tx("Resend code", "আবার কোড পাঠান")}
          </button>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-[var(--muted)]">
        {bn ? "ডেমো: যেকোনো ৬টি সংখ্যা দিলেই চলবে।" : "Demo: any 6 digits will work."}
      </p>
    </>
  );
}

/** Doctors can't review real cases until an admin has checked their licence. */
function DoctorSignupDone() {
  const { tx } = useTx();
  const { registerDoctor } = usePlatform();
  const [name, setName] = React.useState("");
  const [number, setNumber] = React.useState("");
  const [image, setImage] = React.useState<string>();
  const [error, setError] = React.useState<string>();
  const [sent, setSent] = React.useState(false);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImage(await readPhoto(file));
      setError(undefined);
    } catch {
      setError(tx("That file couldn't be read as a photo.", "ফাইলটি ছবি হিসেবে পড়া যায়নি।"));
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !number.trim() || !image) {
      setError(tx("Add your name, licence number and a photo of the licence.", "নাম, লাইসেন্স নম্বর ও লাইসেন্সের ছবি দিন।"));
      return;
    }
    registerDoctor({ name: name.trim(), email: readContact() || "—", licenseNumber: number.trim(), licenseImage: image });
    setError(undefined);
    setSent(true);
  };

  return (
    <div className="text-center">
      <StepDots current={2} />
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--primary-tint)] text-[var(--primary)]">
        <Stethoscope className="h-9 w-9" aria-hidden="true" />
      </span>
      <h1 className="mt-7 font-heading text-[2rem] font-semibold !leading-[1.2] tracking-[-0.03em]">
        {tx("Account created, licence check next", "অ্যাকাউন্ট হয়েছে, এবার লাইসেন্স যাচাই")}
      </h1>
      <p className="mx-auto mt-2.5 max-w-xs text-[15px] leading-relaxed text-[var(--muted)]">
        {tx("Cases open to you once an admin has verified your medical licence.", "অ্যাডমিন আপনার মেডিকেল লাইসেন্স যাচাই করলে কেস দেখতে পারবেন।")}
      </p>
      {sent ? (
        <p role="status" className="mt-6 rounded-2xl bg-[var(--primary-tint)] p-4 text-sm font-medium">
          {tx("Licence sent. You can approve it yourself from the demo admin page.", "লাইসেন্স পাঠানো হয়েছে। ডেমো অ্যাডমিন পাতা থেকে নিজেই অনুমোদন করে দেখতে পারেন।")}{" "}
          <Link href="/dashboard/admin" className={linkCls}>
            {tx("Open admin", "অ্যাডমিন খুলুন")}
          </Link>
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-7 space-y-4 text-left">
          <TextField label={tx("Name on the licence", "লাইসেন্সে থাকা নাম")} icon={User} value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label={tx("Licence number", "লাইসেন্স নম্বর")} icon={ShieldCheck} value={number} onChange={(e) => setNumber(e.target.value)} />
          <label className="block text-sm font-semibold">
            {tx("Photo of the licence", "লাইসেন্সের ছবি")}
            <input type="file" accept="image/*" onChange={pick} className="mt-2 block w-full text-sm font-normal" />
          </label>
          <p className="text-xs text-[var(--muted)]">
            {tx("Demo: use a sample picture, not your real licence. It is saved only in this browser.", "ডেমো: আসল লাইসেন্স নয়, নমুনা ছবি দিন। এটি শুধু এই ব্রাউজারে থাকে।")}
          </p>
          {error && <p role="alert" className="text-[13px] font-medium text-[#dc2626]">{error}</p>}
          <SubmitButton loading={false}>{tx("Send for verification", "যাচাইয়ের জন্য পাঠান")}</SubmitButton>
        </form>
      )}
      <Link
        href="/dashboard/doctor"
        className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-[15px] font-semibold text-white"
      >
        {tx("Preview the doctor desk with sample cases", "নমুনা কেস দিয়ে ডাক্তার ডেস্ক দেখুন")}
      </Link>
    </div>
  );
}

function SignupDone() {
  const { tx } = useTx();
  return (
    <div className="text-center">
      <StepDots current={2} />
      <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#16a34a]/20 [animation-iteration-count:2]" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(140deg,#34d399,#0f9d6b)] text-white shadow-[0_18px_40px_-14px_rgba(15,157,107,0.7)]">
          <PartyPopper className="h-9 w-9" aria-hidden="true" />
        </span>
      </span>
      <h1 className="mt-7 font-heading text-[2rem] font-semibold !leading-[1.2] tracking-[-0.03em]">{tx("You're all set!", "অ্যাকাউন্ট তৈরি হয়েছে!")}</h1>
      <p className="mx-auto mt-2.5 max-w-xs text-[15px] leading-relaxed text-[var(--muted)]">
        {tx("Start with your first skin check — it takes about 30 seconds.", "প্রথম স্কিন চেক দিয়ে শুরু করুন — মাত্র ৩০ সেকেন্ড লাগে।")}
      </p>
      <div className="mt-8 space-y-3">
        <Link
          href="/scan"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_var(--glow)] transition-transform hover:-translate-y-px"
        >
          <ScanLine className="h-4 w-4" aria-hidden="true" />
          {tx("Start my first skin check", "প্রথম স্কিন চেক শুরু করুন")}
        </Link>
        <Link href="/dashboard/user" className="inline-flex h-12 w-full items-center justify-center rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] text-[15px] font-semibold transition-colors hover:bg-[var(--surface-subtle)]">
          {tx("Go to my dashboard", "ড্যাশবোর্ডে যান")}
        </Link>
      </div>
    </div>
  );
}

/* ───────────────────────── New password ───────────────────────── */
export function ResetForm() {
  const { tx } = useTx();
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ pw?: string; confirm?: string }>({});
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!passwordChecks(pw).every((c) => c.ok)) next.pw = tx("Meet all three password rules.", "পাসওয়ার্ডের তিনটি শর্তই পূরণ করুন।");
    if (confirm !== pw || !confirm) next.confirm = tx("Passwords don't match.", "দুটি পাসওয়ার্ড মিলছে না।");
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    await pause();
    setLoading(false);
    setDone(true);
  };

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(140deg,var(--primary-bright),var(--primary))] text-white shadow-[0_18px_40px_-14px_var(--glow)]">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </span>
        <h1 className="mt-7 font-heading text-[2rem] font-semibold !leading-[1.2] tracking-[-0.03em]">{tx("Password updated", "পাসওয়ার্ড পরিবর্তন হয়েছে")}</h1>
        <p className="mx-auto mt-2.5 max-w-xs text-[15px] leading-relaxed text-[var(--muted)]">
          {tx("For your safety, other devices have been signed out.", "আপনার নিরাপত্তার জন্য অন্য ডিভাইসগুলো থেকে লগ আউট করা হয়েছে।")}
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(180deg,var(--primary-bright),var(--primary))] text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_var(--glow)] transition-transform hover:-translate-y-px"
        >
          {tx("Log in with new password", "নতুন পাসওয়ার্ডে লগ ইন করুন")}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <AuthHeading
        icon={<ShieldCheck className="h-6 w-6" aria-hidden="true" />}
        title={tx("Set a new password", "নতুন পাসওয়ার্ড দিন")}
        sub={tx("Choose something you haven't used here before.", "আগে ব্যবহার করেননি এমন একটি পাসওয়ার্ড বেছে নিন।")}
      />
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="space-y-3">
          <PasswordField label={tx("New password", "নতুন পাসওয়ার্ড")} icon={KeyRound} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} error={errors.pw} />
          <PasswordStrength value={pw} />
        </div>
        <PasswordField label={tx("Confirm password", "পাসওয়ার্ড নিশ্চিত করুন")} icon={KeyRound} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
        <SubmitButton loading={loading}>{tx("Update password", "পাসওয়ার্ড আপডেট করুন")}</SubmitButton>
      </form>
      <p className="mt-8 text-center text-sm text-[var(--muted)]">
        <Link href="/login" className={linkCls}>
          {tx("Back to log in", "লগ ইনে ফিরে যান")}
        </Link>
      </p>
    </>
  );
}
