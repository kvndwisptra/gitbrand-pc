"use client";

import Link from "next/link";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  Cpu,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";

  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedPath = searchParams.get("next");

  const allowedPaths = [
    "/checkout",
    "/cart",
    "/orders",
    "/admin",
    "/profile",
  ];

  const nextPath = allowedPaths.includes(requestedPath)
    ? requestedPath
    : "/";

  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const passwordRules = [
    {
      label: "Minimal 8 karakter",
      valid: Array.from(password).length >= 8,
    },
    {
      label: "Minimal satu huruf besar",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "Minimal satu huruf kecil",
      valid: /[a-z]/.test(password),
    },
    {
      label: "Minimal satu angka",
      valid: /[0-9]/.test(password),
    },
    {
      label: "Minimal satu simbol",
      valid: /[!-/:-@[-`{-~]/.test(password),
    },
  ];

  const isPasswordValid = passwordRules.every(
    (rule) => rule.valid
  );

  const strength = passwordRules.filter(
    (rule) => rule.valid
  ).length;

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    const form = new FormData(event.currentTarget);

    const email = form
      .get("email")
      .trim()
      .toLowerCase();

    if (isRegister) {
      const name = form.get("name").trim();
      const confirmation = form.get("confirmation");

      if (!name) {
        setError("Nama lengkap wajib diisi.");
        return;
      }

      if (!isPasswordValid) {
        setError(
          "Password belum memenuhi persyaratan keamanan."
        );
        return;
      }

      if (password !== confirmation) {
        setError("Konfirmasi password tidak sesuai.");
        return;
      }
    }

    setLoading(true);

    try {
      const supabase = createClient();

      if (isRegister) {
        const fullName = form.get("name").trim();

        const { data, error: registerError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
              },
              emailRedirectTo:
                window.location.origin + nextPath,
            },
          });

        if (registerError) throw registerError;

        if (!data.session) {
          setSuccess(
            "Periksa email untuk melakukan verifikasi akun."
          );

          return;
        }
      } else {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (loginError) throw loginError;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      switch (err.code) {
        case "invalid_credentials":
          setError("Email atau password salah.");
          break;

        case "email_not_confirmed":
          setError(
            "Silakan verifikasi email terlebih dahulu."
          );
          break;

        case "over_email_send_rate_limit":
          setError(
            "Batas pengiriman email tercapai. Coba kembali nanti."
          );
          break;

        case "weak_password":
          setError(
            "Password belum memenuhi persyaratan keamanan."
          );
          break;

        case "user_already_exists":
          setError(
            "Akun sudah terdaftar. Silakan masuk."
          );
          break;

        default:
          setError(
            "Permintaan gagal. Silakan coba kembali."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-store py-8 md:py-16">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg md:grid-cols-2">

        {/* Brand Section */}

        <section className="relative flex min-h-44 flex-col justify-end overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-green-950 p-8 md:min-h-[560px] md:p-10">
          <Cpu
            size={300}
            strokeWidth={0.7}
            className="absolute -top-10 -right-12 rotate-12 text-[#76B900]/20"
          />

          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#76B900]/20 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-[#76B900] p-2.5 text-white">
                <Cpu size={28} />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                Gitbrand
                <span className="text-[#76B900]">
                  PC
                </span>
              </h2>
            </div>

            <p className="max-w-xs text-sm leading-7 text-gray-300">
              Temukan komponen terbaik dan bangun
              perangkat impianmu bersama Gitbrand PC.
            </p>
          </div>
        </section>

        {/* Authentication Form */}

        <section className="flex flex-col justify-center p-6 md:p-10">
          <div className="mb-7">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              {isRegister ? "Buat Akun" : "Masuk"}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {isRegister
                ? "Daftar untuk mulai berbelanja."
                : "Selamat datang kembali di Gitbrand PC."}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {isRegister && (
              <div>
                <label
                  htmlFor="name"
                  className="form-label"
                >
                  Nama Lengkap
                </label>

                <input
                  id="name"
                  name="name"
                  required
                  maxLength={120}
                  autoComplete="name"
                  placeholder="Masukkan nama lengkap"
                  className="form-input"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="form-label"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@email.com"
                className="form-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="form-label"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  required
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  placeholder="Masukkan password"
                  className="form-input pr-12"
                />

                <button
                  type="button"
                  aria-label="Tampilkan password"
                  onClick={() => setVisible(!visible)}
                  className="absolute top-1/2 right-4 -translate-y-1/3 text-gray-400 hover:text-green-600"
                >
                  {visible ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {/* Password Validation */}

              {isRegister && (
                <div className="mt-4">
                  <div className="mb-4 flex gap-1.5">
                    {passwordRules.map((rule, index) => (
                      <div
                        key={rule.label}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          index < strength
                            ? strength <= 2
                              ? "bg-red-500"
                              : strength <= 4
                                ? "bg-amber-400"
                                : "bg-green-600"
                            : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="space-y-2">
                    {passwordRules.map((rule) => (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-2 text-xs ${
                          rule.valid
                            ? "text-green-700"
                            : "text-gray-500"
                        }`}
                      >
                        {rule.valid ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Circle size={15} />
                        )}

                        {rule.label}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="confirmation"
                  className="form-label"
                >
                  Konfirmasi Password
                </label>

                <input
                  id="confirmation"
                  name="confirmation"
                  type={visible ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Ulangi password"
                  className="form-input"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                (isRegister && !isPasswordValid)
              }
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Memproses...
                </>
              ) : isRegister ? (
                "Daftar Sekarang"
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            {isRegister
              ? "Sudah memiliki akun?"
              : "Belum memiliki akun?"}{" "}

            <Link
              href={`${
                isRegister ? "/login" : "/register"
              }?next=${encodeURIComponent(nextPath)}`}
              className="font-semibold text-green-700 hover:underline"
            >
              {isRegister ? "Masuk" : "Daftar"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}