"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";

import Loading from "@/app/loading";
import PageContainer from "@/components/ui/PageContainer";

export default function ProfilePage() {
  const { user, loading } = useAuth();

  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    let active = true;

    const supabase = createClient();

    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          setMessage("Profil gagal dimuat.");
          return;
        }

        setProfile(data);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const supabase = createClient();

    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.get("name").trim(),
        phone: form.get("phone").trim(),
        address: form.get("address").trim(),
      })
      .eq("id", user.id)
      .select("id")
      .single();

    setSaving(false);

    setMessage(
      error
        ? "Profil gagal disimpan."
        : "Profil berhasil diperbarui."
    );
  }

  if (loading) return <Loading />;

  if (!user) {
    return (
      <PageContainer>
        <Link href="/login?next=/profile" className="btn-primary">
          Masuk untuk melihat profil
        </Link>
      </PageContainer>
    );
  }

  if (!profile || profile.id !== user.id) {
    return message ? (
      <PageContainer>{message}</PageContainer>
    ) : (
      <Loading />
    );
  }

  return (
    <PageContainer>
      <form
        onSubmit={handleSubmit}
        className="store-card mx-auto max-w-xl space-y-5"
      >
        <h1 className="page-title">Profil Saya</h1>

        <p className="text-gray-500">{user.email}</p>

        <label className="form-label">
          Nama lengkap

          <input
            name="name"
            required
            maxLength={120}
            defaultValue={profile.full_name}
            className="form-input"
          />
        </label>

        <label className="form-label">
          Nomor telepon

          <input
            name="phone"
            type="tel"
            maxLength={25}
            defaultValue={profile.phone || ""}
            className="form-input"
          />
        </label>

        <label className="form-label">
          Alamat

          <textarea
            name="address"
            maxLength={600}
            defaultValue={profile.address || ""}
            className="form-input"
            rows={4}
          />
        </label>

        {message && (
          <p className="text-sm">{message}</p>
        )}

        <button
          disabled={saving}
          className="btn-primary w-full"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>

        <Link
          href="/orders"
          className="btn-secondary w-full"
        >
          Riwayat Pesanan
        </Link>
      </form>
    </PageContainer>
  );
}