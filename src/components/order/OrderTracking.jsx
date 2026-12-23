"use client";

import { useEffect, useState } from "react";

import {
  Package,
  Truck,
  Warehouse,
  MapPin,
  CheckCircle2,
  Clock,
  Copy,
  Navigation,
  Store,
} from "lucide-react";

import {
  getShippingStatus,
  getShippingStart,
  confirmOrderReceived,
} from "@/services/orderService";

import { COURIERS } from "@/constants/checkout";
import { formatDate } from "@/lib/utils";

function getDestination(address) {
  const cities = [
    "Surabaya",
    "Sidoarjo",
    "Gresik",
    "Malang",
    "Mojokerto",
    "Pasuruan",
    "Jakarta",
    "Bandung",
    "Semarang",
    "Yogyakarta",
    "Solo",
    "Bekasi",
    "Tangerang",
    "Depok",
    "Bogor",
    "Medan",
    "Makassar",
    "Denpasar",
    "Balikpapan",
    "Palembang",
    "Banyuwangi",
    "Jember",
    "Kediri",
    "Madiun",
    "Lamongan",
  ];

  const normalizedAddress =
    address?.toLowerCase() || "";

  return (
    cities.find((city) =>
      normalizedAddress.includes(city.toLowerCase())
    ) || "Kota tujuan"
  );
}

function buildDeliveryTimeline(order) {
  const destination = getDestination(order.address);

  return [
    {
      title: "Pesanan sedang dikemas",
      description:
        "Penjual sedang mempersiapkan produk pesanan Anda.",
      location: "Gudang Gitbrand PC, Sidoarjo",
      icon: Package,
      minute: 0,
    },
    {
      title: "Paket telah dijemput kurir",
      description:
        "Paket telah diterima oleh pihak ekspedisi.",
      location: "Sidoarjo",
      icon: Truck,
      minute: 1,
    },
    {
      title: "Paket tiba di pusat sortir",
      description:
        "Paket sedang melalui proses penyortiran.",
      location: "Pusat Sortir Sidoarjo",
      icon: Warehouse,
      minute: 2,
    },
    {
      title: "Paket menuju kota tujuan",
      description:
        "Paket telah meninggalkan pusat sortir.",
      location: `Sidoarjo menuju ${destination}`,
      icon: Navigation,
      minute: 3,
    },
    {
      title: "Paket sedang diantar",
      description:
        "Kurir sedang menuju alamat penerima.",
      location: destination,
      icon: Truck,
      minute: 4,
    },
    {
      title: "Paket telah tiba",
      description:
        "Paket telah tiba di alamat tujuan. Silakan konfirmasi penerimaan.",
      location: destination,
      icon: MapPin,
      minute: 5,
    },
  ];
}

function buildPickupTimeline() {
  return [
    {
      title: "Pesanan diproses",
      description: "Pesanan telah diterima toko.",
      location: "Gitbrand PC, Sidoarjo",
      icon: Store,
      minute: 0,
    },
    {
      title: "Stok diperiksa",
      description: "Petugas sedang memeriksa stok.",
      location: "Gudang Gitbrand PC",
      icon: Warehouse,
      minute: 1,
    },
    {
      title: "Produk disiapkan",
      description: "Produk sedang dipersiapkan.",
      location: "Gudang Gitbrand PC",
      icon: Package,
      minute: 2,
    },
    {
      title: "Produk dikemas",
      description: "Petugas sedang mengemas produk.",
      location: "Gitbrand PC, Sidoarjo",
      icon: Package,
      minute: 3,
    },
    {
      title: "Pemeriksaan akhir",
      description: "Kelengkapan produk sedang diperiksa.",
      location: "Gitbrand PC, Sidoarjo",
      icon: CheckCircle2,
      minute: 4,
    },
    {
      title: "Pesanan siap diambil",
      description: "Silakan mengambil pesanan di toko.",
      location: "Gitbrand PC, Sidoarjo",
      icon: Store,
      minute: 5,
    },
  ];
}

export default function OrderTracking({
  order,
  onOrderUpdated,
  canConfirm,
}) {
  const [currentTime, setCurrentTime] = useState(null);

  const [processing, setProcessing] = useState(false);

  const [copied, setCopied] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(Date.now());
    };

    const initialTimer = setTimeout(updateTime, 0);

    const interval = setInterval(updateTime, 5000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const shipping = getShippingStatus(
    order,
    currentTime
  );

  const isPickup = order.courier === "pickup";

  const isCompleted = order.status === "completed";

  const shippingStart = getShippingStart(order);

  const courier = COURIERS.find(
    (item) => item.id === order.courier
  );

  const timeline = isPickup
    ? buildPickupTimeline()
    : buildDeliveryTimeline(order);

  const startTime = shippingStart
    ? new Date(shippingStart).getTime()
    : null;

  const estimatedArrival = startTime
    ? new Date(startTime + 5 * 60000)
    : null;

  const currentLocation =
    timeline[Math.min(Math.max(shipping.step, 0), 5)]
      ?.location;

  async function copyTrackingNumber() {
    try {
      await navigator.clipboard.writeText(
        order.tracking_number
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Nomor resi gagal disalin.");
    }
  }

  async function handleConfirm() {
    if (processing) return;

    const confirmed = window.confirm(
      "Apakah pesanan sudah diterima?"
    );

    if (!confirmed) return;

    setProcessing(true);
    setError("");

    try {
      await confirmOrderReceived(order.id);

      await onOrderUpdated();
    } catch {
      setError(
        "Konfirmasi gagal. Pastikan pesanan sudah tiba dan coba kembali."
      );
    } finally {
      setProcessing(false);
    }
  }

  if (order.payment_status === "pending") {
    return (
      <section className="store-card">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
            <Clock size={25} />
          </div>

          <div>
            <h2 className="font-bold">
              Menunggu Pembayaran
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Informasi pengiriman tersedia setelah
              pembayaran berhasil.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="tracking"
      className="store-card scroll-mt-40"
    >
      {/* Tracking Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-700">
            {isPickup ? (
              <Store size={25} />
            ) : (
              <Truck size={25} />
            )}
          </div>

          <div>
            <h2 className="section-title">
              {isPickup
                ? "Status Pengambilan"
                : "Lacak Pengiriman"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {courier?.name}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-xs font-semibold ${shipping.color}`}
        >
          {shipping.label}
        </span>
      </div>

      {/* Shipping Information */}

      {!isPickup && order.tracking_number && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4">
          <div>
            <p className="text-xs text-gray-500">
              Nomor Resi
            </p>

            <p className="mt-1 font-mono text-sm font-bold">
              {order.tracking_number}
            </p>
          </div>

          <button
            type="button"
            onClick={copyTrackingNumber}
            className="flex items-center gap-2 text-sm font-semibold text-green-700"
          >
            <Copy size={16} />

            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-gray-500">
            Lokasi Terakhir
          </p>

          <div className="mt-2 flex items-start gap-2">
            <MapPin
              size={18}
              className="shrink-0 text-green-600"
            />

            <p className="text-sm font-semibold">
              {currentLocation}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            {isCompleted
              ? "Waktu Diterima"
              : isPickup
                ? "Estimasi Siap Diambil"
                : "Estimasi Tiba"}
          </p>

          <div className="mt-2 flex items-start gap-2">
            <Clock
              size={18}
              className="shrink-0 text-green-600"
            />

            <p className="text-sm font-semibold">
              {isCompleted && order.received_at
                ? formatDate(order.received_at)
                : estimatedArrival
                  ? formatDate(estimatedArrival)
                  : "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}

      <div className="mt-8">
        <div className="mb-3 flex justify-between text-sm">
          <span className="font-medium">
            Progres Pesanan
          </span>

          <span className="font-bold text-green-700">
            {shipping.progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Progres pesanan"
          aria-valuenow={shipping.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 overflow-hidden rounded-full bg-gray-100"
        >
          <div
            className="h-full rounded-full bg-[#76B900] transition-all duration-700"
            style={{
              width: `${shipping.progress}%`,
            }}
          />
        </div>
      </div>

      {/* Shipping Timeline */}

      <div className="mt-9">
        <h3 className="mb-6 font-bold">
          Riwayat Pengiriman
        </h3>

        <div>
          {isCompleted && order.received_at && (
            <div className="relative flex gap-4 pb-7">
              <div className="absolute top-10 bottom-0 left-5 w-px bg-green-300" />

              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <h4 className="font-semibold text-green-700">
                  Pesanan telah diterima
                </h4>

                <p className="mt-1 text-sm text-gray-500">
                  Pembeli telah mengonfirmasi penerimaan
                  pesanan.
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {formatDate(order.received_at)}
                </p>
              </div>
            </div>
          )}

          {timeline
            .filter((item) => item.minute <= shipping.step)
            .reverse()
            .map((item, index, visibleItems) => {
              const Icon = item.icon;

              const active =
                index === 0 && !isCompleted;

              const eventTime = startTime
                ? new Date(
                    startTime + item.minute * 60000
                  )
                : null;

              return (
                <div
                  key={item.minute}
                  className="relative flex gap-4 pb-7"
                >
                  {index < visibleItems.length - 1 && (
                    <div className="absolute top-10 bottom-0 left-5 w-px bg-green-200" />
                  )}

                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      active
                        ? "bg-[#76B900] text-white"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  <div>
                    <h4
                      className={`text-sm font-semibold md:text-base ${
                        active
                          ? "text-green-700"
                          : "text-gray-800"
                      }`}
                    >
                      {item.title}
                    </h4>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.description}
                    </p>

                    <p className="mt-2 text-xs font-medium text-gray-600">
                      {item.location}
                    </p>

                    {eventTime && (
                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(eventTime)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {error && (
        <p className="error-message mb-4">
          {error}
        </p>
      )}

      {shipping.step === 5 &&
        !isCompleted &&
        canConfirm && (
          <button
            type="button"
            disabled={processing}
            onClick={handleConfirm}
            className="btn-primary w-full"
          >
            <CheckCircle2 size={19} />

            {processing
              ? "Memproses..."
              : "Pesanan Diterima"}
          </button>
        )}

      {isCompleted && (
        <div className="success-message flex items-center justify-center gap-2">
          <CheckCircle2 size={20} />
          Pesanan telah selesai.
        </div>
      )}

      <p className="mt-5 text-center text-xs leading-5 text-gray-400">
        Simulasi pengiriman Gitbrand PC. Lokasi dan waktu
        perjalanan merupakan data demonstrasi.
      </p>
    </section>
  );
}