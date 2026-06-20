"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { Mail, Phone, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

type AuthMode = "sign-in" | "sign-up";
type LoginMethod = "email" | "phone";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();

  const [method, setMethod] = useState<LoginMethod>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const redirect = searchParams.get("redirect") ?? "";

  const handleRedirect = (user: { role?: string | null }) => {
    if (redirect) {
      router.push(redirect as "/dashboard");
      return;
    }
    if (!user.role) {
      router.push("/onboarding");
      return;
    }
    if (user.role === "ADMIN") {
      router.push("/admin");
      return;
    }
    router.push("/dashboard");
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "sign-up" ? "/api/auth/register" : "/api/auth/login";
      const body =
        mode === "sign-up"
          ? { email, password, name: name || undefined }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? t("errorGeneric"));
        return;
      }
      await refresh();
      handleRedirect(data.user);
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      if (!res.ok) {
        setError(t("errorOtpSend"));
        return;
      }
      setOtpSent(true);
    } catch {
      setError(t("errorOtpSend"));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t("errorOtpInvalid"));
        return;
      }
      await refresh();
      handleRedirect(data.user);
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md rounded-2xl border border-border/60 bg-card p-8 shadow-xl"
    >
      <div className="text-center mb-8">
        <h1 className="font-serif text-2xl font-semibold">
          {mode === "sign-in" ? t("signInTitle") : t("signUpTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "sign-in" ? t("signInSubtitle") : t("signUpSubtitle")}
        </p>
      </div>

      <div className="flex rounded-full border border-border/60 p-1 mb-6">
        <button
          type="button"
          onClick={() => { setMethod("email"); setError(""); }}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 rounded-full py-2 text-sm transition-colors",
            method === "email" ? "bg-teal/15 text-foreground" : "text-muted-foreground"
          )}
        >
          <Mail className="h-4 w-4" />
          {t("emailMethod")}
        </button>
        <button
          type="button"
          onClick={() => { setMethod("phone"); setError(""); }}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 rounded-full py-2 text-sm transition-colors",
            method === "phone" ? "bg-teal/15 text-foreground" : "text-muted-foreground"
          )}
        >
          <Phone className="h-4 w-4" />
          {t("phoneMethod")}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {method === "email" ? (
          <motion.form
            key="email"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            onSubmit={handleEmailSubmit}
            className="space-y-4"
          >
            {mode === "sign-up" && (
              <div>
                <Label htmlFor="name">{t("nameLabel")}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("namePlaceholder")}
                  className="mt-1.5 rounded-xl"
                />
              </div>
            )}
            <div>
              <Label htmlFor="email">{t("emailLabel")}</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailPlaceholder")}
                className="mt-1.5 rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="password">{t("passwordLabel")}</Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  className="rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full rounded-full" disabled={loading}>
              {loading
                ? t("loading")
                : mode === "sign-in"
                  ? t("signInButton")
                  : t("signUpButton")}
            </Button>
          </motion.form>
        ) : (
          <motion.div
            key="phone"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            {!otpSent ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="phone">{t("phoneLabel")}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t("phonePlaceholder")}
                    className="mt-1.5 rounded-xl"
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button
                  type="button"
                  className="w-full rounded-full"
                  disabled={loading || !phone}
                  onClick={handleSendOtp}
                >
                  {loading ? t("loading") : t("sendOtp")}
                </Button>
                <p className="text-xs text-center text-muted-foreground">{t("otpHint")}</p>
              </div>
            ) : (
              <form onSubmit={handleOtpVerify} className="space-y-4">
                <div>
                  <Label htmlFor="otp">{t("otpLabel")}</Label>
                  <Input
                    id="otp"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="mt-1.5 rounded-xl text-center tracking-widest"
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full rounded-full" disabled={loading}>
                  {loading ? t("loading") : t("verifyOtp")}
                </Button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-sm text-muted-foreground hover:text-foreground"
                >
                  {t("changePhone")}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
