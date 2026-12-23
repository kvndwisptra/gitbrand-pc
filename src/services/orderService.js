import { createClient } from "@/lib/supabase/client";

// Create Order

export async function createOrder({
  requestId,
  buyerName,
  phone,
  address,
  courier,
  paymentMethod,
  items,
}) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_order",
    {
      p_request_id: requestId,
      p_buyer_name: buyerName,
      p_address: address,
      p_courier: courier,
      p_payment_method: paymentMethod,
      p_phone: phone,
      p_items: items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      })),
    }
  );

  if (error) throw error;

  return data;
}

// Get Order Detail

export async function getOrderById(id) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items(*)
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

// Get Order History

export async function getOrders(userId = null) {
  const supabase = createClient();

  let query = supabase
    .from("orders")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
}

// Payment Simulation

export async function simulatePayment(orderId) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "simulate_payment",
    {
      p_order_id: orderId,
    }
  );

  if (error) throw error;

  return data;
}

// Confirm Order Received

export async function confirmOrderReceived(orderId) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "confirm_order_received",
    {
      p_order_id: orderId,
    }
  );

  if (error) throw error;

  return data;
}

// Shipping Start Time

export function getShippingStart(order) {
  if (order.payment_method === "cod") {
    return order.created_at;
  }

  return order.paid_at;
}

// Shipping Status

export function getShippingStatus(order, currentTime) {
  if (order.status === "completed") {
    return {
      step: 6,
      label: "Pesanan Selesai",
      color: "bg-green-100 text-green-700",
      progress: 100,
    };
  }

  if (order.payment_status === "pending") {
    return {
      step: -1,
      label: "Menunggu Pembayaran",
      color: "bg-amber-100 text-amber-700",
      progress: 0,
    };
  }

  const start = getShippingStart(order);

  if (!start || currentTime == null) {
    return {
      step: 0,
      label: "Pesanan Diproses",
      color: "bg-yellow-100 text-yellow-700",
      progress: 10,
    };
  }

  const elapsedMinutes = Math.max(
    0,
    Math.floor(
      (currentTime - new Date(start).getTime()) / 60000
    )
  );

  const isPickup = order.courier === "pickup";

  const deliverySteps = [
    {
      label: "Pesanan Dikemas",
      color: "bg-yellow-100 text-yellow-700",
      progress: 10,
    },
    {
      label: "Paket Dijemput Kurir",
      color: "bg-blue-100 text-blue-700",
      progress: 25,
    },
    {
      label: "Paket Disortir",
      color: "bg-blue-100 text-blue-700",
      progress: 40,
    },
    {
      label: "Menuju Kota Tujuan",
      color: "bg-blue-100 text-blue-700",
      progress: 60,
    },
    {
      label: "Sedang Diantar Kurir",
      color: "bg-purple-100 text-purple-700",
      progress: 85,
    },
    {
      label: "Paket Telah Tiba",
      color: "bg-green-100 text-green-700",
      progress: 100,
    },
  ];

  const pickupSteps = [
    "Pesanan Diproses",
    "Stok Diperiksa",
    "Produk Disiapkan",
    "Produk Dikemas",
    "Pemeriksaan Akhir",
    "Siap Diambil",
  ];

  const step = Math.min(elapsedMinutes, 5);

  return {
    ...deliverySteps[step],
    step,
    label: isPickup
      ? pickupSteps[step]
      : deliverySteps[step].label,
  };
}