export interface AdminOrder {
  id: string;
  paymentId: string;
  razorpayOrderId?: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: Array<{
    name: string;
    variant?: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  status: "Paid" | "Processing" | "Shipped" | "Delivered" | "Cancelled" | "Refunded";
  paymentStatus: "Paid" | "Refunded" | "Partially Refunded" | "Pending";
  fulfillmentStatus: "Fulfilled" | "Unfulfilled" | "In transit";
  deliveryStatus: "In transit" | "Delivered" | "Failed delivery" | "Tracking added" | "Pending";
  type: "Single" | "Bulk" | "Gift";
  channel: string;
  date: string;
  notes?: string;
  refundAmount?: number;
  refundReason?: string;
  refundDate?: string;
  trackingNumber?: string;
  carrier?: string;
}

const STORAGE_KEY = "annapoorna_admin_orders";

const INITIAL_ORDERS: AdminOrder[] = [
  {
    id: "#GIFT-1044-A",
    paymentId: "pay_Gft99120384712",
    razorpayOrderId: "order_Gft99120384",
    customerName: "Priya Sharma",
    email: "priya.sharma@gmail.com",
    phone: "+91 98401 22334",
    address: "42, Greenways Road, RA Puram",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600028",
    items: [
      { name: "Pure Ghee Mysore Pak", variant: "250g", quantity: 1, price: 230 },
      { name: "Special Murukku", variant: "200g", quantity: 2, price: 150 },
    ],
    subtotal: 530,
    discount: 0,
    delivery: 0,
    total: 530,
    status: "Paid",
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    deliveryStatus: "Pending",
    type: "Gift",
    channel: "Online Store",
    date: new Date().toISOString(),
    notes: "Multi-recipient Gift Shipment 1 of 2 | Sender: Sanjay Surya (+91 90258 14226)",
  },
  {
    id: "#GIFT-1044-B",
    paymentId: "pay_Gft99120384712",
    razorpayOrderId: "order_Gft99120384",
    customerName: "Rajesh Kumar",
    email: "rajesh.k@gmail.com",
    phone: "+91 99001 55667",
    address: "15, 10th Main, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    items: [{ name: "Kaju Katli | Diamond Sweets", variant: "500g", quantity: 1, price: 680 }],
    subtotal: 680,
    discount: 0,
    delivery: 0,
    total: 680,
    status: "Paid",
    paymentStatus: "Paid",
    fulfillmentStatus: "Unfulfilled",
    deliveryStatus: "Pending",
    type: "Gift",
    channel: "Online Store",
    date: new Date().toISOString(),
    notes: "Multi-recipient Gift Shipment 2 of 2 | Sender: Sanjay Surya (+91 90258 14226)",
  },
  {
    id: "#AM-1042",
    paymentId: "pay_Qz89123847a912",
    razorpayOrderId: "order_Qz89123847",
    customerName: "Sanjay Surya",
    email: "sanjaysurya3010@gmail.com",
    phone: "+91 90258 14226",
    address: "30/1, Gomathi Nagar 3rd Street, Ilanji",
    city: "Tenkasi",
    state: "Tamil Nadu",
    pincode: "627805",
    items: [{ name: "Coco Mittai - 200g", variant: "200g", quantity: 1, price: 81 }],
    subtotal: 81,
    discount: 0,
    delivery: 0,
    total: 81,
    status: "Refunded",
    paymentStatus: "Refunded",
    fulfillmentStatus: "Unfulfilled",
    deliveryStatus: "Pending",
    type: "Single",
    channel: "Online Store",
    date: new Date(Date.now() - 3600000).toISOString(),
    refundAmount: 81,
    refundReason: "Customer cancellation request",
  },
  {
    id: "#AM-1041",
    paymentId: "pay_Px923847120384",
    razorpayOrderId: "order_Px92384712",
    customerName: "Prema Murugesan",
    email: "prema.m@gmail.com",
    phone: "+91 96002 00484",
    address: "12/2, Bypass Road, Ram Nagar",
    city: "Madurai",
    state: "Tamil Nadu",
    pincode: "625016",
    items: [
      { name: "Pure Ghee Mysore Pak", variant: "500g", quantity: 2, price: 450 },
      { name: "Special Karasev", variant: "250g", quantity: 1, price: 233.16 },
    ],
    subtotal: 1133.16,
    discount: 0,
    delivery: 0,
    total: 1133.16,
    status: "Shipped",
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    deliveryStatus: "In transit",
    type: "Single",
    channel: "Online Store",
    date: new Date(Date.now() - 86400000).toISOString(),
    trackingNumber: "90619137243",
    carrier: "Bluedart",
  },
  {
    id: "#AM-1040",
    paymentId: "pay_Py883719230192",
    razorpayOrderId: "order_Py88371923",
    customerName: "Mani Kandam",
    email: "mani.k@yahoo.com",
    phone: "+91 98421 00192",
    address: "45, Vaniyar Street, SS Colony",
    city: "Madurai",
    state: "Tamil Nadu",
    pincode: "625010",
    items: [{ name: "Festival Gift Box", variant: "1kg", quantity: 2, price: 769.91 }],
    subtotal: 1539.82,
    discount: 0,
    delivery: 0,
    total: 1539.82,
    status: "Delivered",
    paymentStatus: "Paid",
    fulfillmentStatus: "Fulfilled",
    deliveryStatus: "Delivered",
    type: "Bulk",
    channel: "Online Store",
    date: new Date(Date.now() - 172800000).toISOString(),
  },
];

export function getAdminOrders(): AdminOrder[] {
  if (typeof window === "undefined") return INITIAL_ORDERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let orders: AdminOrder[] = raw ? JSON.parse(raw) : INITIAL_ORDERS;

    // Explicitly purge #AM-1043 test order from localStorage if present
    const cleanOrders = orders.filter((o) => o.id !== "#AM-1043");
    if (cleanOrders.length !== orders.length) {
      orders = cleanOrders;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    }

    // Check sessionStorage for last placed order (checkout or multi-shipment gift)
    const lastOrderRaw = sessionStorage.getItem("am_last_order");
    if (lastOrderRaw) {
      try {
        const lastOrder = JSON.parse(lastOrderRaw);
        if (lastOrder && lastOrder.shipments && Array.isArray(lastOrder.shipments)) {
          lastOrder.shipments.forEach((s: any, idx: number) => {
            const shipId =
              lastOrder.shopifyOrderIds?.[idx] ||
              `#GIFT-${Date.now().toString().slice(-5)}-${idx + 1}`;
            const exists = orders.some((o) => o.id === shipId);
            if (!exists && s.recipient) {
              const newOrder: AdminOrder = {
                id: shipId,
                paymentId: lastOrder.paymentId || `pay_gift_${Date.now()}`,
                customerName: s.recipient.name,
                email:
                  s.recipient.email ||
                  lastOrder.deliveryDetails?.email ||
                  "gift@annapoornamithai.com",
                phone: s.recipient.mobile || s.recipient.phone,
                address: `${s.recipient.addressLine1}${s.recipient.addressLine2 ? `, ${s.recipient.addressLine2}` : ""}`,
                city: s.recipient.city,
                state: s.recipient.state,
                pincode: s.recipient.pincode,
                items: (s.items || []).map((i: any) => ({
                  name: i.productName || i.name,
                  variant: i.variantName || i.variant,
                  quantity: i.quantity,
                  price: i.price,
                })),
                subtotal: s.subtotal || 0,
                discount: 0,
                delivery: 0,
                total: s.subtotal || 0,
                status: "Paid",
                paymentStatus: "Paid",
                fulfillmentStatus: "Unfulfilled",
                deliveryStatus: "Pending",
                type: "Gift",
                channel: "Online Store",
                date: lastOrder.date || new Date().toISOString(),
                notes: `Gift Shipment ${idx + 1} of ${lastOrder.shipments.length} | Sender: ${lastOrder.deliveryDetails?.fullName || "Customer"}`,
              };
              orders = [newOrder, ...orders];
            }
          });
          localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
        } else if (lastOrder && (lastOrder.orderId || lastOrder.paymentId)) {
          const orderId = lastOrder.orderId || `#AM-${Math.floor(100000 + Math.random() * 900000)}`;
          const exists = orders.some(
            (o) => o.id === orderId || (lastOrder.paymentId && o.paymentId === lastOrder.paymentId),
          );
          if (!exists) {
            const newOrder: AdminOrder = {
              id: orderId,
              paymentId: lastOrder.paymentId || `pay_${Date.now()}`,
              customerName: lastOrder.deliveryDetails?.fullName || "Customer",
              email: lastOrder.deliveryDetails?.email || "customer@example.com",
              phone: lastOrder.deliveryDetails?.mobile || "+91 90000 00000",
              address: lastOrder.deliveryDetails?.addressLine1 || "Address",
              city: lastOrder.deliveryDetails?.city || "Madurai",
              state: lastOrder.deliveryDetails?.state || "Tamil Nadu",
              pincode: lastOrder.deliveryDetails?.pincode || "625016",
              items: (lastOrder.cartItems || []).map((i: any) => ({
                name: i.productName || i.name,
                variant: i.variantName || i.variant,
                quantity: i.quantity,
                price: i.price,
              })),
              subtotal: lastOrder.subtotal || lastOrder.grandTotal || 0,
              discount: lastOrder.discount || 0,
              delivery: lastOrder.delivery || 0,
              total: lastOrder.grandTotal || 0,
              status: "Paid",
              paymentStatus: "Paid",
              fulfillmentStatus: "Unfulfilled",
              deliveryStatus: "Pending",
              type: lastOrder.mode === "gift" ? "Gift" : "Single",
              channel: "Online Store",
              date: lastOrder.date || new Date().toISOString(),
            };
            orders = [newOrder, ...orders];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
          }
        }
      } catch {}
    }

    return orders;
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveAdminOrder(
  order: Partial<AdminOrder> & { id: string; customerName: string },
): void {
  if (typeof window === "undefined") return;
  const current = getAdminOrders();
  const fullOrder: AdminOrder = {
    paymentId: order.paymentId || `pay_${Date.now()}`,
    razorpayOrderId: order.razorpayOrderId,
    email: order.email || "customer@annapoornamithai.com",
    phone: order.phone || "+91 90000 00000",
    address: order.address || "Delivery Address",
    city: order.city || "Madurai",
    state: order.state || "Tamil Nadu",
    pincode: order.pincode || "625016",
    items: order.items || [],
    subtotal: order.subtotal || order.total || 0,
    discount: order.discount || 0,
    delivery: order.delivery || 0,
    total: order.total || 0,
    status: order.status || "Paid",
    paymentStatus: order.paymentStatus || "Paid",
    fulfillmentStatus: order.fulfillmentStatus || "Unfulfilled",
    deliveryStatus: order.deliveryStatus || "Pending",
    type: order.type || "Bulk",
    channel: order.channel || "Online Store",
    date: order.date || new Date().toISOString(),
    notes: order.notes,
    ...order,
  };

  const filtered = current.filter((o) => o.id !== fullOrder.id);
  const updated = [fullOrder, ...filtered];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to save order to admin store", err);
  }
}

export function updateAdminOrderStatus(orderId: string, status: AdminOrder["status"]): void {
  if (typeof window === "undefined") return;
  const current = getAdminOrders();
  const updated = current.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status,
          paymentStatus: status === "Refunded" ? "Refunded" : o.paymentStatus,
          fulfillmentStatus:
            status === "Delivered" || status === "Shipped" ? "Fulfilled" : o.fulfillmentStatus,
        }
      : o,
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to update order status", err);
  }
}

export function refundAdminOrder(orderId: string, amount: number, reason: string): void {
  if (typeof window === "undefined") return;
  const current = getAdminOrders();
  const updated = current.map((o) => {
    if (o.id === orderId) {
      const isFullRefund = amount >= o.total;
      return {
        ...o,
        status: (isFullRefund ? "Refunded" : o.status) as AdminOrder["status"],
        paymentStatus: (isFullRefund
          ? "Refunded"
          : "Partially Refunded") as AdminOrder["paymentStatus"],
        refundAmount: amount,
        refundReason: reason,
        refundDate: new Date().toISOString(),
      };
    }
    return o;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to process refund", err);
  }
}

export function updateTrackingInfo(
  orderId: string,
  trackingNumber: string,
  carrier: string = "Bluedart",
): void {
  if (typeof window === "undefined") return;
  const current = getAdminOrders();
  const updated = current.map((o) => {
    if (o.id === orderId) {
      return {
        ...o,
        trackingNumber,
        carrier,
        deliveryStatus: "In transit" as AdminOrder["deliveryStatus"],
        fulfillmentStatus: "Fulfilled" as AdminOrder["fulfillmentStatus"],
      };
    }
    return o;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to update tracking info", err);
  }
}

export function deleteAdminOrder(orderId: string): void {
  if (typeof window === "undefined") return;
  const current = getAdminOrders();
  const updated = current.filter((o) => o.id !== orderId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Failed to delete order", err);
  }
}
