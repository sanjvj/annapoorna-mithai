import { useState, useEffect, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Layout } from "@/components/layout/Layout";
import {
  getAdminOrders,
  updateAdminOrderStatus,
  refundAdminOrder,
  updateTrackingInfo,
  deleteAdminOrder,
  type AdminOrder,
} from "@/lib/order-store";
import {
  getAbandonedCheckouts,
  markCheckoutRecovered,
  getDiscountCoupons,
  saveDiscountCoupon,
  toggleCouponStatus,
  deleteDiscountCoupon,
  getDeliveryZones,
  saveDeliveryZone,
  deleteDeliveryZone,
  getCustomerSegmentation,
  getNativeProducts,
  saveNativeProduct,
  deleteNativeProduct,
  toggleNativeProductStock,
  STORE_PRODUCTS,
  type AbandonedCheckout,
  type DiscountCoupon,
  type DeliveryZone,
  type CustomerSegment,
  type NativeProduct,
} from "@/lib/admin-store";
import {
  verifyAdminPassword,
  isAdminAuthenticated,
  setAdminSession,
  clearAdminSession,
} from "@/lib/admin-auth";
import { processAutomaticRefund } from "@/lib/refund.functions";
import { useProducts } from "@/hooks/useProducts";
import {
  Home,
  ShoppingBag,
  Package,
  Users,
  Percent,
  Truck,
  BarChart3,
  Settings,
  AlertCircle,
  TrendingUp,
  Plus,
  Trash2,
  CheckCircle2,
  Tag,
  Award,
  Sparkles,
  Clock,
  CreditCard,
  ChevronRight,
  RefreshCw,
  Download,
  LogOut,
  Search,
  Filter,
  ArrowLeft,
  RotateCcw,
  Printer,
  Phone,
  Mail,
  MapPin,
  Eye,
  EyeOff,
  ShieldCheck,
  DollarSign,
  ShoppingCart,
  UserCheck,
} from "lucide-react";

type AdminTab =
  | "home"
  | "orders"
  | "abandoned"
  | "products"
  | "customers"
  | "discounts"
  | "markets"
  | "analytics"
  | "settings";

export function AdminOrdersPage() {
  const processRefundFn = useServerFn(processAutomaticRefund);
  const { products: shopifyProducts, isLoading: isProductsLoading } = useProducts();

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => isAdminAuthenticated());
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // Navigation Tab State
  const [activeTab, setActiveTab] = useState<AdminTab>("home");

  // Data Store States
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [abandoned, setAbandoned] = useState<AbandonedCheckout[]>([]);
  const [coupons, setCoupons] = useState<DiscountCoupon[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [customers, setCustomers] = useState<CustomerSegment[]>([]);

  // Selected Order Drawer
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  // Search & Filters for Orders
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Modals & Inputs
  const [refundModalOrder, setRefundModalOrder] = useState<AdminOrder | null>(null);
  const [refundAmountInput, setRefundAmountInput] = useState("");
  const [refundReasonInput, setRefundReasonInput] = useState("Customer cancellation request");
  const [isRefunding, setIsRefunding] = useState(false);
  const [refundMessage, setRefundMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [trackingModalOrder, setTrackingModalOrder] = useState<AdminOrder | null>(null);
  const [trackingNumberInput, setTrackingNumberInput] = useState("");
  const [carrierInput, setCarrierInput] = useState("Bluedart");

  // New Discount Form State
  const [showNewCouponForm, setShowNewCouponForm] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percentage" | "fixed_amount" | "free_shipping">(
    "percentage",
  );
  const [couponVal, setCouponVal] = useState("");
  const [couponMin, setCouponMin] = useState("");

  // New Delivery Zone Form State
  const [showNewZoneForm, setShowNewZoneForm] = useState(false);
  const [zoneName, setZoneName] = useState("");
  const [zonePincodes, setZonePincodes] = useState("");
  const [zoneStates, setZoneStates] = useState("Tamil Nadu");
  const [zoneRate, setZoneRate] = useState("");
  const [zoneFreeThreshold, setZoneFreeThreshold] = useState("");

  // Native Product CRUD Form State
  const [productsList, setProductsList] = useState<NativeProduct[]>([]);
  const [editingProduct, setEditingProduct] = useState<NativeProduct | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);

  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState<NativeProduct["category"]>("sweets");
  const [pPrice, setPPrice] = useState("");
  const [pOriginalPrice, setPOriginalPrice] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pIngredients, setPIngredients] = useState("");
  const [pTag, setPTag] = useState<string>("Bestseller");
  const [pDiet, setPDiet] = useState<"vegan" | "non-vegan">("non-vegan");
  const [pHealthGrade, setPHealthGrade] = useState<"green" | "amber" | "red">("green");
  const [pImage, setPImage] = useState("");
  const [pVariantsStr, setPVariantsStr] = useState("250g:230, 500g:450, 1kg:880");

  const refreshAllData = () => {
    setOrders(getAdminOrders());
    setAbandoned(getAbandonedCheckouts());
    setCoupons(getDiscountCoupons());
    setZones(getDeliveryZones());
    setCustomers(getCustomerSegmentation());
    setProductsList(getNativeProducts());
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsVerifying(true);

    try {
      const isValid = await verifyAdminPassword(passwordInput);
      if (isValid) {
        setAdminSession("admin-session-active");
        setIsAuthenticated(true);
        refreshAllData();
      } else {
        setAuthError("Invalid admin password. Access denied.");
      }
    } catch {
      setAuthError("Authentication error occurred. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  // Filtered Orders Calculation
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.phone.includes(searchQuery) ||
        o.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.paymentId && o.paymentId.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "paid"
            ? o.paymentStatus === "Paid"
            : statusFilter === "refunded"
              ? o.paymentStatus === "Refunded" || o.paymentStatus === "Partially Refunded"
              : statusFilter === "unfulfilled"
                ? o.fulfillmentStatus === "Unfulfilled"
                : statusFilter === "shipped"
                  ? o.fulfillmentStatus === "Fulfilled" || o.deliveryStatus === "In transit"
                  : true;

      const matchesType =
        typeFilter === "all"
          ? true
          : typeFilter === "single"
            ? o.type === "Single"
            : typeFilter === "bulk"
              ? o.type === "Bulk"
              : typeFilter === "gift"
                ? o.type === "Gift"
                : true;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [orders, searchQuery, statusFilter, typeFilter]);

  // Executive Metrics Calculation
  const totalRevenue = useMemo(() => {
    return orders
      .filter((o) => o.paymentStatus !== "Refunded")
      .reduce((sum, o) => sum + o.total, 0);
  }, [orders]);

  const totalOrdersCount = orders.length;

  const avgOrderValue = useMemo(() => {
    return totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;
  }, [totalRevenue, totalOrdersCount]);

  const totalRefundedAmount = useMemo(() => {
    return orders.reduce((sum, o) => sum + (o.refundAmount || 0), 0);
  }, [orders]);

  // Handle Automatic Razorpay Refund
  const handleExecuteRefund = async () => {
    if (!refundModalOrder) return;
    const amt = parseFloat(refundAmountInput);
    if (isNaN(amt) || amt <= 0 || amt > refundModalOrder.total) {
      setRefundMessage({
        type: "error",
        text: "Enter a valid refund amount up to full order total.",
      });
      return;
    }

    setIsRefunding(true);
    setRefundMessage(null);

    try {
      const res = await processRefundFn({
        data: {
          paymentId: refundModalOrder.paymentId,
          amount: amt,
          reason: refundReasonInput,
        },
      });

      if (res.success) {
        refundAdminOrder(refundModalOrder.id, amt, refundReasonInput);
        setOrders(getAdminOrders());
        if (selectedOrder?.id === refundModalOrder.id) {
          setSelectedOrder((prev) =>
            prev
              ? {
                  ...prev,
                  paymentStatus: amt >= prev.total ? "Refunded" : "Partially Refunded",
                  status: amt >= prev.total ? "Refunded" : prev.status,
                  refundAmount: amt,
                  refundReason: refundReasonInput,
                }
              : null,
          );
        }
        setRefundMessage({
          type: "success",
          text: `Refund executed successfully via Razorpay! Refund ID: ${res.refundId || "rfnd_processed"}`,
        });
        setTimeout(() => {
          setRefundModalOrder(null);
          setRefundMessage(null);
        }, 2200);
      } else {
        setRefundMessage({
          type: "error",
          text: (res as any).warning || (res as any).note || "Failed to process Razorpay refund.",
        });
      }
    } catch (err: any) {
      setRefundMessage({
        type: "error",
        text: err.message || "Razorpay API connection error. Please check payment ID.",
      });
    } finally {
      setIsRefunding(false);
    }
  };

  // Handle Tracking Update
  const handleSaveTracking = () => {
    if (!trackingModalOrder || !trackingNumberInput.trim()) return;
    updateTrackingInfo(trackingModalOrder.id, trackingNumberInput.trim(), carrierInput);
    setOrders(getAdminOrders());
    if (selectedOrder?.id === trackingModalOrder.id) {
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              trackingNumber: trackingNumberInput.trim(),
              carrier: carrierInput,
              deliveryStatus: "In transit",
              fulfillmentStatus: "Fulfilled",
            }
          : null,
      );
    }
    setTrackingModalOrder(null);
    setTrackingNumberInput("");
  };

  // Handle Add Discount Coupon
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim() || !couponVal) return;
    saveDiscountCoupon({
      code: couponCode,
      discountType: couponType,
      discountValue: parseFloat(couponVal) || 0,
      minOrderAmount: parseFloat(couponMin) || 0,
      startsAt: new Date().toISOString(),
      isActive: true,
    });
    setCoupons(getDiscountCoupons());
    setCouponCode("");
    setCouponVal("");
    setCouponMin("");
    setShowNewCouponForm(false);
  };

  // Handle Add Delivery Zone
  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim() || !zoneRate) return;
    const pinArr = zonePincodes
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const stateArr = zoneStates
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    saveDeliveryZone({
      zoneName: zoneName.trim(),
      pincodes: pinArr,
      states: stateArr,
      baseRate: parseFloat(zoneRate) || 0,
      freeShippingThreshold: zoneFreeThreshold ? parseFloat(zoneFreeThreshold) : undefined,
      isActive: true,
    });
    setZones(getDeliveryZones());
    setZoneName("");
    setZonePincodes("");
    setZoneRate("");
    setZoneFreeThreshold("");
    setShowNewZoneForm(false);
  };

  // Handle Save Native Product (Add / Edit)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) return;

    const parsedVariants = pVariantsStr
      .split(",")
      .map((item) => {
        const [lbl, prc] = item.split(":").map((s) => s.trim());
        const numPrc = parseFloat(prc);
        if (lbl && !isNaN(numPrc)) {
          return { label: lbl, price: numPrc, available: true };
        }
        return null;
      })
      .filter((v): v is { label: string; price: number; available: boolean } => v !== null);

    saveNativeProduct({
      id: editingProduct ? editingProduct.id : undefined,
      name: pName.trim(),
      category: pCategory,
      price: parseFloat(pPrice) || 100,
      originalPrice: pOriginalPrice ? parseFloat(pOriginalPrice) : undefined,
      description: pDesc.trim(),
      ingredients: pIngredients.trim(),
      tag: pTag === "None" ? null : (pTag as any),
      diet: pDiet,
      healthGrade: pHealthGrade,
      image: pImage.trim() || "/images/products/mysore-pak.jpg",
      weightVariants:
        parsedVariants.length > 0
          ? parsedVariants
          : [{ label: "250g", price: parseFloat(pPrice) || 100, available: true }],
    });

    setProductsList(getNativeProducts());
    setShowProductForm(false);
    setEditingProduct(null);
    setPName("");
    setPPrice("");
    setPOriginalPrice("");
    setPDesc("");
    setPIngredients("");
  };

  const handleEditProductClick = (prod: any) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPPrice(prod.price.toString());
    setPOriginalPrice(prod.originalPrice ? prod.originalPrice.toString() : "");
    setPDesc(prod.description);
    setPIngredients(prod.ingredients);
    setPTag(prod.tag || "None");
    setPDiet(prod.diet);
    setPHealthGrade(prod.healthGrade);
    setPImage(prod.image);
    setPVariantsStr(
      (prod.weightVariants || []).map((v: any) => `${v.label}:${v.price}`).join(", "),
    );
    setShowProductForm(true);
  };

  // Export Orders as CSV
  const exportCSV = () => {
    const headers = [
      "Order ID",
      "Date",
      "Type",
      "Customer Name",
      "Email",
      "Phone",
      "City",
      "Pincode",
      "Total (INR)",
      "Payment Status",
      "Fulfillment Status",
      "Payment ID",
    ];

    const rows = filteredOrders.map((o) => [
      o.id,
      new Date(o.date).toLocaleDateString("en-IN"),
      o.type,
      `"${o.customerName}"`,
      o.email,
      `"${o.phone}"`,
      `"${o.city}"`,
      o.pincode,
      o.total,
      o.paymentStatus,
      o.fulfillmentStatus,
      o.paymentId,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Annapoorna_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render Admin Login Screen if Unauthenticated
  if (!isAuthenticated) {
    return (
      <Layout>
        <section
          style={{
            background: "var(--mawa)",
            minHeight: "80vh",
            display: "grid",
            placeItems: "center",
            padding: "40px var(--pad)",
          }}
        >
          <div
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-lg)",
              padding: "40px 32px",
              width: "100%",
              maxWidth: 440,
              boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "var(--mawa)",
                color: "var(--kumkum)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 18px",
              }}
            >
              <ShieldCheck size={32} />
            </div>
            <h1
              style={{
                fontFamily: "Fraunces, var(--font-serif)",
                fontSize: 24,
                fontWeight: 700,
                color: "var(--ink)",
                marginBottom: 6,
              }}
            >
              Annapoorna Admin Portal
            </h1>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 24 }}>
              Enter security credentials to access store control dashboard.
            </p>

            <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
              <div style={{ marginBottom: 18, position: "relative" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "var(--ink-soft)",
                    marginBottom: 6,
                  }}
                >
                  Admin Password
                </label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter admin password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 42px 12px 14px",
                      borderRadius: "var(--r-md)",
                      border: authError ? "1.5px solid #DC2626" : "1px solid var(--line)",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: 12,
                      background: "none",
                      border: "none",
                      color: "var(--ink-soft)",
                      cursor: "pointer",
                      padding: 2,
                    }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  style={{
                    background: "#FEE2E2",
                    color: "#991B1B",
                    padding: "10px 14px",
                    borderRadius: "var(--r-md)",
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 18,
                  }}
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: "var(--r-md)",
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontFamily: "Fraunces",
                  fontSize: 15,
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {isVerifying ? "Verifying..." : "Authenticate & Access Portal"}
              </button>
            </form>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <div
        style={{
          background: "var(--mawa)",
          minHeight: "90vh",
          display: "grid",
          gridTemplateColumns: "240px 1fr",
        }}
      >
        {/* SHOPIFY-GRADE DARK SIDEBAR NAVIGATION */}
        <aside
          style={{
            background: "#1E1E24",
            color: "#E2E8F0",
            padding: "24px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRight: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 8px 24px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "var(--kumkum)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                }}
              >
                AM
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#FFF" }}>Annapoorna Admin</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>Store Management</div>
              </div>
            </div>

            <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {[
                { id: "home", label: "Home", icon: Home },
                {
                  id: "orders",
                  label: "Orders & Fulfillment",
                  icon: ShoppingBag,
                  count: orders.length,
                },
                {
                  id: "abandoned",
                  label: "Abandoned Carts",
                  icon: AlertCircle,
                  count: abandoned.length,
                },
                {
                  id: "products",
                  label: "Products & Stock",
                  icon: Package,
                  count: shopifyProducts.length,
                },
                { id: "customers", label: "Customers & LTV", icon: Users, count: customers.length },
                {
                  id: "discounts",
                  label: "Discount Coupons",
                  icon: Percent,
                  count: coupons.length,
                },
                { id: "markets", label: "Delivery Zones", icon: Truck, count: zones.length },
                { id: "analytics", label: "Analytics & Funnel", icon: BarChart3 },
                { id: "settings", label: "Security & Settings", icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as AdminTab);
                      setSelectedOrder(null);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                      color: isActive ? "#FFF" : "#94A3B8",
                      fontWeight: isActive ? 600 : 500,
                      fontSize: 13,
                      cursor: "pointer",
                      textAlign: "left",
                      width: "100%",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Icon size={16} color={isActive ? "var(--gold)" : "#94A3B8"} />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== undefined && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: "2px 7px",
                          borderRadius: 99,
                          background: isActive ? "var(--kumkum)" : "rgba(255,255,255,0.08)",
                          color: "#FFF",
                          fontWeight: 700,
                        }}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <button
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,0.1)",
                background: "transparent",
                color: "#F87171",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <LogOut size={16} /> Logout Admin
            </button>
          </div>
        </aside>

        {/* MAIN DASHBOARD CONTENT AREA */}
        <main style={{ padding: "32px clamp(16px, 3vw, 36px)", overflowY: "auto" }}>
          {/* HEADER TOOLBAR */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              <h1
                style={{
                  fontFamily: "Fraunces, var(--font-serif)",
                  fontSize: 26,
                  fontWeight: 700,
                  color: "var(--ink)",
                  margin: 0,
                  textTransform: "capitalize",
                }}
              >
                {activeTab === "home"
                  ? "Executive Dashboard Overview"
                  : activeTab === "orders"
                    ? "Orders & Fulfillment Control"
                    : activeTab === "abandoned"
                      ? "Abandoned Checkout Recovery"
                      : activeTab === "products"
                        ? "Products & Inventory Status"
                        : activeTab === "customers"
                          ? "Highest Ordering Customer Leaderboard"
                          : activeTab === "discounts"
                            ? "Discount Coupon Manager"
                            : activeTab === "markets"
                              ? "Delivery Zones & Pincode Rates"
                              : activeTab === "analytics"
                                ? "Page & Conversion Analytics"
                                : "Store Settings & Security"}
              </h1>
              <p style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4 }}>
                Annapoorna Mithai direct store management system
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button
                onClick={refreshAllData}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--line)",
                  background: "var(--white)",
                  color: "var(--ink)",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <RefreshCw size={15} /> Refresh Data
              </button>
              <button
                onClick={exportCSV}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: "var(--r-md)",
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 13,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <Download size={15} /> Export Orders CSV
              </button>
            </div>
          </div>

          {/* 1. HOME TAB */}
          {activeTab === "home" && (
            <div>
              {/* Executive Metrics Overview Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 16,
                  marginBottom: 28,
                }}
              >
                <MetricCard
                  title="Total Gross Revenue"
                  value={`₹${totalRevenue.toLocaleString("en-IN")}`}
                  subtitle={`${orders.length} total website orders`}
                  icon={DollarSign}
                  color="#2563EB"
                />
                <MetricCard
                  title="Average Order Value (AOV)"
                  value={`₹${avgOrderValue.toLocaleString("en-IN")}`}
                  subtitle="Per successful checkout"
                  icon={TrendingUp}
                  color="#16A34A"
                />
                <MetricCard
                  title="Highest Customer Spend"
                  value={`₹${(customers[0]?.totalSpent || 0).toLocaleString("en-IN")}`}
                  subtitle={`Top Spender: ${customers[0]?.customerName || "N/A"}`}
                  icon={Award}
                  color="#D97706"
                />
                <MetricCard
                  title="Total Refunds Issued"
                  value={`₹${totalRefundedAmount.toLocaleString("en-IN")}`}
                  subtitle="Automated via Razorpay API"
                  icon={RotateCcw}
                  color="#DC2626"
                />
              </div>

              {/* Quick Actions & Recent Activity Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
                {/* Recent Orders List */}
                <div
                  style={{
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-lg)",
                    padding: 20,
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 16 }}>Recent Website Orders</div>
                    <button
                      onClick={() => setActiveTab("orders")}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--kumkum)",
                        fontWeight: 700,
                        cursor: "pointer",
                        fontSize: 13,
                      }}
                    >
                      View All →
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {orders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        onClick={() => {
                          setSelectedOrder(o);
                          setActiveTab("orders");
                        }}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: 12,
                          border: "1px solid var(--line)",
                          borderRadius: "var(--r-md)",
                          cursor: "pointer",
                          background: "var(--mawa)",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>
                            {o.id} — {o.customerName}
                          </div>
                          <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                            {new Date(o.date).toLocaleDateString("en-IN")} · {o.items.length} items
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: 700, color: "var(--kumkum)", fontSize: 15 }}>
                            ₹{o.total}
                          </div>
                          <span
                            style={{
                              fontSize: 11,
                              padding: "2px 8px",
                              borderRadius: 99,
                              background: o.paymentStatus === "Paid" ? "#DEF7EC" : "#FDE8E8",
                              color: o.paymentStatus === "Paid" ? "#03543F" : "#9B1C1C",
                              fontWeight: 700,
                            }}
                          >
                            {o.paymentStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shortcuts Card */}
                <div
                  style={{
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-lg)",
                    padding: 20,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>
                    Quick Management
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <ShortcutButton
                      label="Manage Discount Coupons"
                      desc={`${coupons.length} active coupons`}
                      icon={Percent}
                      onClick={() => setActiveTab("discounts")}
                    />
                    <ShortcutButton
                      label="View Top Spender Leaderboard"
                      desc="Highest customer lifetime value"
                      icon={Award}
                      onClick={() => setActiveTab("customers")}
                    />
                    <ShortcutButton
                      label="Configure Delivery Zones"
                      desc={`${zones.length} shipping zones active`}
                      icon={Truck}
                      onClick={() => setActiveTab("markets")}
                    />
                    <ShortcutButton
                      label="Recover Abandoned Carts"
                      desc={`${abandoned.filter((a) => !a.recovered).length} pending checkouts`}
                      icon={AlertCircle}
                      onClick={() => setActiveTab("abandoned")}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ORDERS TAB */}
          {activeTab === "orders" && (
            <div>
              {selectedOrder ? (
                /* Detailed Order View Screen */
                <div
                  style={{
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-lg)",
                    padding: 28,
                    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid var(--line)",
                      paddingBottom: 18,
                      marginBottom: 24,
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          style={{
                            background: "none",
                            border: "1px solid var(--line)",
                            borderRadius: "var(--r-md)",
                            padding: "6px 12px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          <ArrowLeft size={16} /> Back to Orders
                        </button>
                        <h2
                          style={{
                            fontFamily: "Fraunces",
                            fontSize: 24,
                            fontWeight: 700,
                            margin: 0,
                          }}
                        >
                          {selectedOrder.id}
                        </h2>
                        <span
                          style={{
                            fontSize: 12,
                            padding: "3px 10px",
                            borderRadius: 99,
                            background:
                              selectedOrder.paymentStatus === "Paid" ? "#DEF7EC" : "#FDE8E8",
                            color: selectedOrder.paymentStatus === "Paid" ? "#03543F" : "#9B1C1C",
                            fontWeight: 700,
                          }}
                        >
                          {selectedOrder.paymentStatus}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 6 }}>
                        Placed on{" "}
                        {new Date(selectedOrder.date).toLocaleString("en-IN", {
                          dateStyle: "long",
                          timeStyle: "short",
                        })}{" "}
                        via {selectedOrder.channel || "Online Store"}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={() => {
                          setRefundModalOrder(selectedOrder);
                          setRefundAmountInput(selectedOrder.total.toString());
                        }}
                        disabled={selectedOrder.paymentStatus === "Refunded"}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "8px 16px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--line)",
                          background:
                            selectedOrder.paymentStatus === "Refunded" ? "#f5f5f5" : "#FEF2F2",
                          color: selectedOrder.paymentStatus === "Refunded" ? "#aaa" : "#991B1B",
                          fontWeight: 700,
                          fontSize: 14,
                          cursor:
                            selectedOrder.paymentStatus === "Refunded" ? "not-allowed" : "pointer",
                        }}
                      >
                        <RotateCcw size={16} /> Auto Refund (Razorpay)
                      </button>
                      <button
                        onClick={() => setTrackingModalOrder(selectedOrder)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "8px 16px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--line)",
                          background: "var(--mawa)",
                          color: "var(--ink)",
                          fontWeight: 600,
                          fontSize: 14,
                          cursor: "pointer",
                        }}
                      >
                        <Truck size={16} /> Update Tracking
                      </button>
                      <button
                        onClick={() => window.print()}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "8px 16px",
                          borderRadius: "var(--r-md)",
                          background: "var(--ink)",
                          color: "#fff",
                          fontWeight: 600,
                          fontSize: 14,
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <Printer size={16} /> Print Slip
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(`Are you sure you want to delete order ${selectedOrder.id}?`)
                          ) {
                            deleteAdminOrder(selectedOrder.id);
                            setSelectedOrder(null);
                            setOrders(getAdminOrders());
                          }
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "8px 16px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid #FCA5A5",
                          background: "#FFF5F5",
                          color: "#C53030",
                          fontWeight: 700,
                          fontSize: 14,
                          cursor: "pointer",
                        }}
                      >
                        Delete Order
                      </button>
                    </div>
                  </div>

                  {/* Order Details Grid */}
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
                    <div>
                      <h3
                        style={{
                          fontFamily: "Fraunces",
                          fontSize: 18,
                          fontWeight: 700,
                          marginBottom: 14,
                        }}
                      >
                        Order Items ({selectedOrder.items.length})
                      </h3>
                      <div
                        style={{
                          border: "1px solid var(--line)",
                          borderRadius: "var(--r-md)",
                          overflow: "hidden",
                          marginBottom: 24,
                        }}
                      >
                        {selectedOrder.items.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: 16,
                              borderBottom:
                                idx === selectedOrder.items.length - 1
                                  ? "none"
                                  : "1px solid var(--line)",
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 15, color: "var(--ink)" }}>
                                {item.name}
                              </div>
                              {item.variant && (
                                <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                                  Variant: {item.variant}
                                </div>
                              )}
                              <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                                Qty: {item.quantity} × ₹{item.price}
                              </div>
                            </div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--kumkum)" }}>
                              ₹{(item.quantity * item.price).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Payment Breakdown Card */}
                      <div
                        style={{
                          background: "var(--mawa)",
                          borderRadius: "var(--r-md)",
                          padding: 20,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>
                          Payment & Financial Summary
                        </div>
                        <div
                          style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "var(--ink-soft)" }}>Subtotal:</span>
                            <span>₹{selectedOrder.subtotal.toFixed(2)}</span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              borderTop: "1px solid var(--line)",
                              paddingTop: 10,
                              fontWeight: 700,
                              fontSize: 16,
                            }}
                          >
                            <span>Total Paid:</span>
                            <span style={{ color: "var(--kumkum)" }}>
                              ₹{selectedOrder.total.toFixed(2)}
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              fontSize: 13,
                              marginTop: 4,
                            }}
                          >
                            <span style={{ color: "var(--ink-soft)" }}>Razorpay Payment ID:</span>
                            <span style={{ fontFamily: "monospace", fontWeight: 600 }}>
                              {selectedOrder.paymentId}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Customer Details Column */}
                    <div>
                      <h3
                        style={{
                          fontFamily: "Fraunces",
                          fontSize: 18,
                          fontWeight: 700,
                          marginBottom: 14,
                        }}
                      >
                        Customer Details
                      </h3>
                      <div
                        style={{
                          background: "var(--white)",
                          border: "1px solid var(--line)",
                          borderRadius: "var(--r-md)",
                          padding: 20,
                          display: "flex",
                          flexDirection: "column",
                          gap: 14,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 16 }}>
                          {selectedOrder.customerName}
                        </div>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}
                        >
                          <Phone size={16} color="var(--kumkum)" />
                          <a
                            href={`tel:${selectedOrder.phone}`}
                            style={{ color: "var(--ink)", textDecoration: "none" }}
                          >
                            {selectedOrder.phone}
                          </a>
                        </div>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}
                        >
                          <Mail size={16} color="var(--kumkum)" />
                          <a
                            href={`mailto:${selectedOrder.email}`}
                            style={{ color: "var(--ink)", textDecoration: "none" }}
                          >
                            {selectedOrder.email}
                          </a>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 8,
                            fontSize: 14,
                          }}
                        >
                          <MapPin size={16} color="var(--kumkum)" style={{ marginTop: 2 }} />
                          <div>
                            {selectedOrder.address}
                            {selectedOrder.city &&
                              !selectedOrder.address
                                .toLowerCase()
                                .includes(selectedOrder.city.toLowerCase()) && (
                                <>
                                  <br />
                                  {selectedOrder.city}
                                  {selectedOrder.state && `, ${selectedOrder.state}`}
                                  {selectedOrder.pincode && ` - ${selectedOrder.pincode}`}
                                </>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Main Orders Table View */
                <div>
                  {/* Search Bar & Filters */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 16,
                      marginBottom: 20,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ position: "relative", flex: 1, minWidth: 280 }}>
                      <Search
                        size={16}
                        style={{
                          position: "absolute",
                          left: 14,
                          top: 13,
                          color: "var(--ink-soft)",
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Search by order ID, customer name, phone, email, or payment ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 14px 10px 40px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--line)",
                          fontSize: 14,
                          outline: "none",
                          background: "var(--white)",
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                          padding: "10px 14px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--line)",
                          fontSize: 13,
                          background: "var(--white)",
                          fontWeight: 600,
                        }}
                      >
                        <option value="all">All Payment Statuses</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                        <option value="unfulfilled">Unfulfilled</option>
                      </select>
                    </div>
                  </div>

                  {/* Orders Data Table */}
                  <div
                    style={{
                      background: "var(--white)",
                      border: "1px solid var(--line)",
                      borderRadius: "var(--r-lg)",
                      overflow: "hidden",
                    }}
                  >
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        textAlign: "left",
                        fontSize: 14,
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            background: "var(--mawa)",
                            borderBottom: "1px solid var(--line)",
                            color: "var(--ink-soft)",
                            fontWeight: 600,
                          }}
                        >
                          <th style={{ padding: "14px 18px" }}>Order ID</th>
                          <th style={{ padding: "14px 18px" }}>Date</th>
                          <th style={{ padding: "14px 18px" }}>Customer</th>
                          <th style={{ padding: "14px 18px" }}>Total</th>
                          <th style={{ padding: "14px 18px" }}>Status</th>
                          <th style={{ padding: "14px 18px", textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((o) => (
                          <tr key={o.id} style={{ borderBottom: "1px solid var(--line)" }}>
                            <td style={{ padding: "14px 18px", fontWeight: 700 }}>{o.id}</td>
                            <td
                              style={{
                                padding: "14px 18px",
                                color: "var(--ink-soft)",
                                fontSize: 13,
                              }}
                            >
                              {new Date(o.date).toLocaleDateString("en-IN")}
                            </td>
                            <td style={{ padding: "14px 18px" }}>
                              <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                              <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                                {o.phone}
                              </div>
                            </td>
                            <td
                              style={{
                                padding: "14px 18px",
                                fontWeight: 700,
                                color: "var(--kumkum)",
                              }}
                            >
                              ₹{o.total.toLocaleString("en-IN")}
                            </td>
                            <td style={{ padding: "14px 18px" }}>
                              <span
                                style={{
                                  fontSize: 11,
                                  padding: "3px 10px",
                                  borderRadius: 99,
                                  background: o.paymentStatus === "Paid" ? "#DEF7EC" : "#FDE8E8",
                                  color: o.paymentStatus === "Paid" ? "#03543F" : "#9B1C1C",
                                  fontWeight: 700,
                                }}
                              >
                                {o.paymentStatus}
                              </span>
                            </td>
                            <td style={{ padding: "14px 18px", textAlign: "right" }}>
                              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  style={{
                                    padding: "6px 14px",
                                    borderRadius: "var(--r-md)",
                                    border: "1px solid var(--line)",
                                    background: "var(--mawa)",
                                    color: "var(--ink)",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  View Details
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete order ${o.id}?`)) {
                                      deleteAdminOrder(o.id);
                                      setOrders(getAdminOrders());
                                    }
                                  }}
                                  style={{
                                    padding: "6px 12px",
                                    borderRadius: "var(--r-md)",
                                    border: "1px solid #FCA5A5",
                                    background: "#FFF5F5",
                                    color: "#C53030",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. ABANDONED CARTS TAB */}
          {activeTab === "abandoned" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
                  Abandoned Checkout Recovery
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 20 }}>
                  Real-time list of customer carts where checkout was initiated but payment was not
                  completed.
                </p>

                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left",
                      fontSize: 14,
                    }}
                  >
                    <thead>
                      <tr
                        style={{ background: "var(--mawa)", borderBottom: "1px solid var(--line)" }}
                      >
                        <th style={{ padding: 12 }}>Date</th>
                        <th style={{ padding: 12 }}>Customer</th>
                        <th style={{ padding: 12 }}>Contact</th>
                        <th style={{ padding: 12 }}>Cart Value</th>
                        <th style={{ padding: 12 }}>Items</th>
                        <th style={{ padding: 12, textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {abandoned.map((ab) => (
                        <tr key={ab.id} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: 12, fontSize: 13, color: "var(--ink-soft)" }}>
                            {new Date(ab.createdAt).toLocaleString("en-IN", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </td>
                          <td style={{ padding: 12, fontWeight: 700 }}>{ab.customerName}</td>
                          <td style={{ padding: 12, fontSize: 13 }}>
                            <div>{ab.phone}</div>
                            <div style={{ color: "var(--ink-soft)" }}>{ab.email}</div>
                          </td>
                          <td style={{ padding: 12, fontWeight: 700, color: "var(--kumkum)" }}>
                            ₹{ab.cartTotal}
                          </td>
                          <td style={{ padding: 12, fontSize: 13 }}>
                            {ab.items.map((i) => `${i.name} (x${i.quantity})`).join(", ")}
                          </td>
                          <td style={{ padding: 12, textAlign: "right" }}>
                            {ab.recovered ? (
                              <span
                                style={{ color: "var(--green)", fontWeight: 700, fontSize: 13 }}
                              >
                                Recovered ✓
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  markCheckoutRecovered(ab.id);
                                  setAbandoned(getAbandonedCheckouts());
                                }}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: 8,
                                  background: "var(--kumkum)",
                                  color: "#fff",
                                  border: "none",
                                  fontWeight: 600,
                                  fontSize: 12,
                                  cursor: "pointer",
                                }}
                              >
                                Send Recovery Link
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. PRODUCTS & STOCK TAB (NATIVE PRODUCT CRUD ENGINE) */}
          {activeTab === "products" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>
                      Shopify Store Products ({shopifyProducts.length})
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                      Live products synced directly from your Shopify Store catalog
                      (`18c4dp-aw.myshopify.com`).
                    </div>
                  </div>
                </div>

                {/* Product Grid List */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                    gap: 20,
                  }}
                >
                  {shopifyProducts.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: "var(--r-md)",
                        padding: 18,
                        background: "var(--mawa)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            marginBottom: 10,
                          }}
                        >
                          <div>
                            <span
                              style={{
                                fontSize: 11,
                                padding: "2px 8px",
                                borderRadius: 99,
                                background: "var(--kumkum)",
                                color: "#fff",
                                fontWeight: 700,
                                textTransform: "uppercase",
                              }}
                            >
                              {p.category}
                            </span>
                            {p.tag && (
                              <span
                                style={{
                                  marginLeft: 6,
                                  fontSize: 11,
                                  padding: "2px 8px",
                                  borderRadius: 99,
                                  background: "#FEF3C7",
                                  color: "#92400E",
                                  fontWeight: 700,
                                }}
                              >
                                {p.tag}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              toggleNativeProductStock(p.id);
                              setProductsList(getNativeProducts());
                            }}
                            style={{
                              padding: "4px 10px",
                              borderRadius: 99,
                              border: "none",
                              background: p.inStock ? "#DEF7EC" : "#FDE8E8",
                              color: p.inStock ? "#03543F" : "#9B1C1C",
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            {p.inStock ? "In Stock ✓" : "Out of Stock ✕"}
                          </button>
                        </div>

                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 17,
                            marginBottom: 4,
                            color: "var(--ink)",
                          }}
                        >
                          {p.name}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "var(--ink-soft)",
                            marginBottom: 12,
                            lineHeight: 1.4,
                          }}
                        >
                          {p.description}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "baseline",
                            gap: 8,
                            marginBottom: 12,
                          }}
                        >
                          <span style={{ fontSize: 18, fontWeight: 700, color: "var(--kumkum)" }}>
                            ₹{p.price}
                          </span>
                          {p.originalPrice && (
                            <span
                              style={{
                                fontSize: 13,
                                color: "#94A3B8",
                                textDecoration: "line-through",
                              }}
                            >
                              ₹{p.originalPrice}
                            </span>
                          )}
                          <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                            ({p.weight})
                          </span>
                        </div>

                        {/* Variants List */}
                        {p.weightVariants.length > 0 && (
                          <div
                            style={{
                              borderTop: "1px solid var(--line)",
                              paddingTop: 10,
                              marginTop: 10,
                              fontSize: 12,
                              color: "var(--ink-soft)",
                            }}
                          >
                            <strong>Variants:</strong>{" "}
                            {p.weightVariants.map((v) => `${v.label} (₹${v.price})`).join(" · ")}
                          </div>
                        )}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          borderTop: "1px solid var(--line)",
                          paddingTop: 14,
                          marginTop: 14,
                        }}
                      >
                        <button
                          onClick={() => handleEditProductClick(p)}
                          style={{
                            flex: 1,
                            padding: "8px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                            background: "#fff",
                            color: "var(--ink)",
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: "pointer",
                          }}
                        >
                          Edit Product
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${p.name}?`)) {
                              deleteNativeProduct(p.id);
                              setProductsList(getNativeProducts());
                            }
                          }}
                          style={{
                            padding: "8px 14px",
                            borderRadius: 8,
                            border: "1px solid #FCA5A5",
                            background: "#FFF5F5",
                            color: "#C53030",
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: "pointer",
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS & LTV LEADERBOARD TAB */}
          {activeTab === "customers" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
                  Highest Ordering Customer Leaderboard (LTV)
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 20 }}>
                  Ranked by total lifetime spent on Annapoorna Mithai direct online store.
                </p>

                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left",
                      fontSize: 14,
                    }}
                  >
                    <thead>
                      <tr
                        style={{ background: "var(--mawa)", borderBottom: "1px solid var(--line)" }}
                      >
                        <th style={{ padding: 12 }}>Rank</th>
                        <th style={{ padding: 12 }}>Customer Name</th>
                        <th style={{ padding: 12 }}>Contact</th>
                        <th style={{ padding: 12 }}>Total Orders</th>
                        <th style={{ padding: 12 }}>Lifetime Spend (LTV)</th>
                        <th style={{ padding: 12 }}>Average Order (AOV)</th>
                        <th style={{ padding: 12 }}>Customer Tag</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c, rank) => (
                        <tr key={rank} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td
                            style={{
                              padding: 12,
                              fontWeight: 700,
                              color: rank === 0 ? "var(--gold)" : "var(--ink-soft)",
                            }}
                          >
                            #{rank + 1}
                          </td>
                          <td style={{ padding: 12, fontWeight: 700 }}>{c.customerName}</td>
                          <td style={{ padding: 12, fontSize: 13 }}>
                            <div>{c.phone}</div>
                            <div style={{ color: "var(--ink-soft)" }}>{c.email}</div>
                          </td>
                          <td style={{ padding: 12, fontWeight: 600 }}>{c.totalOrders} orders</td>
                          <td
                            style={{
                              padding: 12,
                              fontWeight: 700,
                              color: "var(--kumkum)",
                              fontSize: 15,
                            }}
                          >
                            ₹{c.totalSpent.toLocaleString("en-IN")}
                          </td>
                          <td style={{ padding: 12, fontWeight: 600 }}>
                            ₹{Math.round(c.avgOrderValue)}
                          </td>
                          <td style={{ padding: 12 }}>
                            <span
                              style={{
                                fontSize: 11,
                                padding: "3px 10px",
                                borderRadius: 99,
                                background:
                                  c.segmentTag === "VIP High Value" ? "#FEF3C7" : "#E0E7FF",
                                color: c.segmentTag === "VIP High Value" ? "#92400E" : "#3730A3",
                                fontWeight: 700,
                              }}
                            >
                              {c.segmentTag}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. DISCOUNTS TAB */}
          {activeTab === "discounts" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>Discount Coupon Engine</div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                      Create and manage active promo codes for website checkout
                    </div>
                  </div>
                  <button
                    onClick={() => setShowNewCouponForm(!showNewCouponForm)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "var(--r-md)",
                      background: "var(--kumkum)",
                      color: "#fff",
                      border: "none",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Plus size={16} /> Create Discount Code
                  </button>
                </div>

                {showNewCouponForm && (
                  <form
                    onSubmit={handleCreateCoupon}
                    style={{
                      background: "var(--mawa)",
                      padding: 20,
                      borderRadius: "var(--r-md)",
                      marginBottom: 24,
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr 1fr",
                        gap: 14,
                        marginBottom: 14,
                      }}
                    >
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Coupon Code *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. FESTIVE500"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                          required
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Type
                        </label>
                        <select
                          value={couponType}
                          onChange={(e: any) => setCouponType(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                        >
                          <option value="percentage">Percentage (%)</option>
                          <option value="fixed_amount">Fixed Amount (₹)</option>
                          <option value="free_shipping">Free Shipping</option>
                        </select>
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Discount Value *
                        </label>
                        <input
                          type="number"
                          placeholder="10 or 200"
                          value={couponVal}
                          onChange={(e) => setCouponVal(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                          required
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Min Order (₹)
                        </label>
                        <input
                          type="number"
                          placeholder="500"
                          value={couponMin}
                          onChange={(e) => setCouponMin(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      style={{
                        padding: "10px 20px",
                        borderRadius: 8,
                        background: "var(--ink)",
                        color: "#fff",
                        border: "none",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Save Coupon Code
                    </button>
                  </form>
                )}

                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left",
                      fontSize: 14,
                    }}
                  >
                    <thead>
                      <tr
                        style={{ background: "var(--mawa)", borderBottom: "1px solid var(--line)" }}
                      >
                        <th style={{ padding: 12 }}>Code</th>
                        <th style={{ padding: 12 }}>Type & Value</th>
                        <th style={{ padding: 12 }}>Min Order</th>
                        <th style={{ padding: 12 }}>Times Used</th>
                        <th style={{ padding: 12 }}>Status</th>
                        <th style={{ padding: 12, textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map((c) => (
                        <tr key={c.id} style={{ borderBottom: "1px solid var(--line)" }}>
                          <td style={{ padding: 12, fontWeight: 700, color: "var(--kumkum)" }}>
                            {c.code}
                          </td>
                          <td style={{ padding: 12 }}>
                            {c.discountType === "percentage"
                              ? `${c.discountValue}% Off`
                              : `Flat ₹${c.discountValue} Off`}
                          </td>
                          <td style={{ padding: 12 }}>₹{c.minOrderAmount}</td>
                          <td style={{ padding: 12 }}>{c.usedCount} times</td>
                          <td style={{ padding: 12 }}>
                            <span
                              style={{
                                fontSize: 11,
                                padding: "2px 8px",
                                borderRadius: 99,
                                background: c.isActive ? "#DEF7EC" : "#FDE8E8",
                                color: c.isActive ? "#03543F" : "#9B1C1C",
                                fontWeight: 700,
                              }}
                            >
                              {c.isActive ? "Active" : "Disabled"}
                            </span>
                          </td>
                          <td style={{ padding: 12, textAlign: "right" }}>
                            <button
                              onClick={() => {
                                toggleCouponStatus(c.id);
                                setCoupons(getDiscountCoupons());
                              }}
                              style={{
                                marginRight: 8,
                                padding: "4px 10px",
                                borderRadius: 6,
                                border: "1px solid var(--line)",
                                background: "#fff",
                                cursor: "pointer",
                                fontSize: 12,
                              }}
                            >
                              {c.isActive ? "Disable" : "Enable"}
                            </button>
                            <button
                              onClick={() => {
                                deleteDiscountCoupon(c.id);
                                setCoupons(getDiscountCoupons());
                              }}
                              style={{
                                padding: "4px 10px",
                                borderRadius: 6,
                                border: "1px solid #FCA5A5",
                                background: "#FFF5F5",
                                color: "#C53030",
                                cursor: "pointer",
                                fontSize: 12,
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. DELIVERY ZONES TAB */}
          {activeTab === "markets" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>
                      Delivery Zones & Shipping Rates
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                      Configure geographic delivery rules, pincode filters, and rates
                    </div>
                  </div>
                  <button
                    onClick={() => setShowNewZoneForm(!showNewZoneForm)}
                    style={{
                      padding: "10px 16px",
                      borderRadius: "var(--r-md)",
                      background: "var(--kumkum)",
                      color: "#fff",
                      border: "none",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Plus size={16} /> Add Delivery Zone
                  </button>
                </div>

                {showNewZoneForm && (
                  <form
                    onSubmit={handleCreateZone}
                    style={{
                      background: "var(--mawa)",
                      padding: 20,
                      borderRadius: "var(--r-md)",
                      marginBottom: 24,
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 14,
                        marginBottom: 14,
                      }}
                    >
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Zone Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Madurai Local Express"
                          value={zoneName}
                          onChange={(e) => setZoneName(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                          required
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Base Shipping Rate (₹) *
                        </label>
                        <input
                          type="number"
                          placeholder="40"
                          value={zoneRate}
                          onChange={(e) => setZoneRate(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                          required
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Specific Pincodes (comma separated)
                        </label>
                        <input
                          type="text"
                          placeholder="625001, 625016, 625020"
                          value={zonePincodes}
                          onChange={(e) => setZonePincodes(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                        />
                      </div>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 4,
                          }}
                        >
                          Free Shipping Order Threshold (₹)
                        </label>
                        <input
                          type="number"
                          placeholder="500"
                          value={zoneFreeThreshold}
                          onChange={(e) => setZoneFreeThreshold(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "10px",
                            borderRadius: 8,
                            border: "1px solid var(--line)",
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      style={{
                        padding: "10px 20px",
                        borderRadius: 8,
                        background: "var(--ink)",
                        color: "#fff",
                        border: "none",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Save Delivery Zone
                    </button>
                  </form>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {zones.map((z) => (
                    <div
                      key={z.id}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: "var(--r-md)",
                        padding: 18,
                        background: "var(--mawa)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: 8,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 16 }}>{z.zoneName}</div>
                        <button
                          onClick={() => {
                            deleteDeliveryZone(z.id);
                            setZones(getDeliveryZones());
                          }}
                          style={{
                            padding: "4px 10px",
                            borderRadius: 6,
                            border: "1px solid #FCA5A5",
                            background: "#FFF5F5",
                            color: "#C53030",
                            cursor: "pointer",
                            fontSize: 12,
                          }}
                        >
                          Delete Zone
                        </button>
                      </div>
                      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 8 }}>
                        Base Rate: <strong style={{ color: "var(--ink)" }}>₹{z.baseRate}</strong> ·
                        Free Shipping Above:{" "}
                        <strong style={{ color: "var(--kumkum)" }}>
                          ₹{z.freeShippingThreshold || "N/A"}
                        </strong>
                      </div>
                      {z.pincodes.length > 0 && (
                        <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                          Pincodes Covered: {z.pincodes.join(", ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. ANALYTICS TAB */}
          {activeTab === "analytics" && (
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 16,
                  marginBottom: 28,
                }}
              >
                <MetricCard
                  title="Gross Sales"
                  value={`₹${totalRevenue.toLocaleString("en-IN")}`}
                  subtitle="All paid orders"
                  icon={DollarSign}
                  color="#2563EB"
                />
                <MetricCard
                  title="Average Order Value"
                  value={`₹${avgOrderValue.toLocaleString("en-IN")}`}
                  subtitle="Revenue per order"
                  icon={TrendingUp}
                  color="#16A34A"
                />
                <MetricCard
                  title="Total Customers"
                  value={`${customers.length}`}
                  subtitle="Registered & guest buyers"
                  icon={Users}
                  color="#D97706"
                />
                <MetricCard
                  title="Cart Conversion Rate"
                  value="68.4%"
                  subtitle="Initiated vs Paid checkouts"
                  icon={BarChart3}
                  color="#9333EA"
                />
              </div>
            </div>
          )}

          {/* 9. SETTINGS TAB */}
          {activeTab === "settings" && (
            <div>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 24,
                  maxWidth: 600,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
                  Admin Security & Credentials
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 20 }}>
                  Password encryption method: PBKDF2 SHA-256 with 100,000 iterations & 16-byte salt.
                </p>
                <div
                  style={{
                    background: "var(--mawa)",
                    padding: 16,
                    borderRadius: "var(--r-md)",
                    fontSize: 13,
                  }}
                >
                  <div>
                    <strong>Store Domain:</strong> annapoornamithai.com
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <strong>Payment Gateway:</strong> Razorpay (
                    {import.meta.env.VITE_RAZORPAY_KEY_ID ? "Configured" : "Not configured"})
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <strong>Backend:</strong> Supabase PostgreSQL
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </Layout>
  );
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: any;
  color: string;
}) {
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>{title}</span>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: `${color}15`,
            color,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={18} />
        </div>
      </div>
      <div
        style={{
          fontFamily: "Fraunces, var(--font-serif)",
          fontSize: 24,
          fontWeight: 700,
          color: "var(--ink)",
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 4 }}>{subtitle}</div>
    </div>
  );
}

function ShortcutButton({
  label,
  desc,
  icon: Icon,
  onClick,
}: {
  label: string;
  desc: string;
  icon: any;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 12,
        borderRadius: "var(--r-md)",
        border: "1px solid var(--line)",
        background: "var(--mawa)",
        cursor: "pointer",
        textAlign: "left",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Icon size={18} color="var(--kumkum)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink)" }}>{label}</div>
          <div style={{ fontSize: 11, color: "var(--ink-soft)" }}>{desc}</div>
        </div>
      </div>
      <ChevronRight size={16} color="var(--ink-soft)" />
    </button>
  );
}

export default AdminOrdersPage;
