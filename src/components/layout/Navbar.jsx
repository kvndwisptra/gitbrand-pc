"use client";

import Link from "next/link";

import {
  Cpu,
  Search,
  ShoppingCart,
  UserRound,
  LogOut,
  LayoutDashboard,
  Package,
  ChevronDown,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function Navbar() {
  const router = useRouter();

  const isMounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const {
    user,
    isAdmin,
    loading: authLoading,
    logout,
  } = useAuth();

  const loading = !isMounted || authLoading;

  const { cartCount } = useCart();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  function handleSearch(event) {
    event.preventDefault();

    setOpen(false);

    router.push(
      `/?q=${encodeURIComponent(search.trim())}#produk`
    );
  }

  async function handleLogout() {
    try {
      await logout();

      setOpen(false);
      router.replace("/");
    } catch {
      alert("Gagal keluar dari akun.");
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#262626] bg-[#0D0D0D]/95 backdrop-blur-xl">
      <div className="container-store">
        <nav className="flex flex-wrap items-center gap-3 py-4 lg:gap-8">

          {/* Logo */}

          <Link
            href="/"
            onClick={() => {
              setSearch("");
              setOpen(false);
            }}
            className="group flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#18C425] text-black transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(24,196,37,0.45)]">
              <Cpu
                size={26}
                strokeWidth={2.2}
              />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Gitbrand
              <span className="text-[#18C425]">
                PC
              </span>
            </span>
          </Link>

          {/* Search Bar */}

          <form
            role="search"
            onSubmit={handleSearch}
            className="relative order-3 w-full lg:order-2 lg:flex-1"
          >
            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari laptop, VGA, processor..."
              aria-label="Cari produk"
              className="w-full rounded-xl border border-[#303030] bg-[#1C1C1C] py-3 pr-14 pl-5 text-sm text-white placeholder:text-[#858585] focus:border-[#18C425] focus:ring-2 focus:ring-[#18C425]/10 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Cari"
              className="absolute top-1/2 right-2 flex h-9 w-10 -translate-y-1/2 items-center justify-center rounded-lg bg-[#18C425] text-black hover:bg-[#35E443]"
            >
              <Search
                size={19}
                strokeWidth={2.3}
              />
            </button>
          </form>

          {/* Navigation Actions */}

          <div className="order-2 ml-auto flex items-center gap-3 lg:order-3 lg:gap-5">

            {/* Shopping Cart */}

            <Link
              href="/cart"
              aria-label="Keranjang belanja"
              onClick={() => setOpen(false)}
              className="relative rounded-xl p-2 text-gray-200 hover:bg-[#222222] hover:text-[#18C425]"
            >
              <ShoppingCart
                size={23}
                strokeWidth={1.8}
              />

              {isMounted && cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#18C425] px-1 text-[10px] font-bold text-black">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <div className="hidden h-7 w-px bg-[#333333] sm:block" />

            {/* Authentication Loading */}

            {loading && (
              <div className="h-10 w-20 rounded-xl bg-[#1C1C1C] md:w-32" />
            )}

            {/* Guest Navigation */}

            {!loading && !user && (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-[#18C425] px-4 py-2.5 text-sm font-semibold text-[#18C425] hover:bg-[#18C425]/10 md:px-5"
                >
                  Masuk
                </Link>

                <Link
                  href="/register"
                  className="hidden rounded-xl bg-[#18C425] px-6 py-2.5 text-sm font-bold text-black transition-all duration-300 hover:bg-[#35E443] hover:shadow-[0_0_18px_rgba(24,196,37,0.25)] sm:block"
                >
                  Daftar
                </Link>
              </>
            )}

            {/* User Account */}

            {!loading && user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpen(!open)}
                  aria-expanded={open}
                  aria-label="Menu akun"
                  className="flex items-center gap-2 rounded-xl border border-[#292929] bg-[#191919] px-3 py-2 text-white hover:border-[#18C425]"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#18C425]/15 text-[#18C425]">
                    <UserRound size={17} />
                  </div>

                  <span className="hidden max-w-28 truncate text-sm font-semibold md:block">
                    {user.user_metadata?.full_name ||
                      user.email?.split("@")[0]}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`text-gray-400 transition-transform duration-200 ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}

                {open && (
                  <>
                    <button
                      type="button"
                      aria-label="Tutup menu"
                      onClick={() => setOpen(false)}
                      className="fixed inset-0 z-40 cursor-default"
                    />

                    <div className="absolute top-14 right-0 z-50 w-64 overflow-hidden rounded-2xl border border-[#303030] bg-[#151515] p-3 shadow-2xl">

                      {/* Account Information */}

                      <div className="mb-2 border-b border-[#292929] px-3 py-3">
                        <p className="truncate text-sm font-semibold text-white">
                          {user.user_metadata?.full_name ||
                            user.email?.split("@")[0]}
                        </p>

                        <p className="mt-1 truncate text-xs text-gray-400">
                          {user.email}
                        </p>

                        {isAdmin && (
                          <span className="mt-2 inline-block rounded-md bg-[#18C425]/10 px-2 py-1 text-[10px] font-bold text-[#18C425]">
                            ADMINISTRATOR
                          </span>
                        )}
                      </div>

                      <Link
                        href="/profile"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-300 hover:bg-[#242424] hover:text-white"
                      >
                        <UserRound size={18} />
                        Profil Saya
                      </Link>

                      <Link
                        href="/orders"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-300 hover:bg-[#242424] hover:text-white"
                      >
                        <Package size={18} />
                        Pesanan Saya
                      </Link>

                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 rounded-xl p-3 text-sm text-[#18C425] hover:bg-[#18C425]/10"
                        >
                          <LayoutDashboard size={18} />
                          Dashboard Admin
                        </Link>
                      )}

                      <hr className="my-2 border-[#292929]" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        <LogOut size={18} />
                        Keluar
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}