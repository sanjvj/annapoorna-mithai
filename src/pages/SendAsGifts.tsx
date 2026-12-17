import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/context/CartContext";
import { useRecipients } from "@/hooks/useRecipients";
import { useGiftRouting, type GiftCartItem } from "@/hooks/useGiftRouting";
import StepIndicator from "@/components/gift-routing/StepIndicator";
import Step1Recipients from "@/components/gift-routing/Step1Recipients";
import Step2Assign from "@/components/gift-routing/Step2Assign";
import Step3Review from "@/components/gift-routing/Step3Review";
// Step 4 handled by /checkout
import GiftConfirmation from "@/components/gift-routing/GiftConfirmation";

export default function SendAsGifts() {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { recipients, addRecipient, updateRecipient, deleteRecipient } = useRecipients();
  const routing = useGiftRouting();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [confirmedOrders] = useState<string[]>([]);
  const [paymentId] = useState<string>("");

  const cartItems: GiftCartItem[] = useMemo(
    () =>
      Object.values(cart).map((line) => ({
        cartItemId: line.selectedVariant.id,
        productName: line.product.name,
        variantName: line.selectedVariant.label,
        variantId: line.selectedVariant.id,
        price: line.selectedVariant.price,
        quantity: line.quantity,
        imageUrl: line.product.image ?? "",
      })),
    [cart],
  );

  useEffect(() => {
    if (cartItems.length === 0 && confirmedOrders.length === 0) {
      toast.error("Your cart is empty. Add items before sending as gifts.");
      navigate({ to: "/cart" });
    }
  }, [cartItems.length, confirmedOrders.length, navigate]);

  const shipments = useMemo(
    () => routing.getShipments(cartItems, recipients),
    [routing, cartItems, recipients],
  );
  const grandTotal = useMemo(() => shipments.reduce((s, sh) => s + sh.subtotal, 0), [shipments]);

  if (confirmedOrders.length > 0) {
    return (
      <Layout>
        <GiftConfirmation
          confirmedOrders={confirmedOrders}
          paymentId={paymentId}
          shipments={shipments}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ background: "var(--mawa)", minHeight: "100vh", padding: "var(--pad)" }}>
        <div style={{ maxWidth: "var(--maxw)", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div
              style={{
                color: "var(--gold)",
                fontSize: 11,
                fontFamily: "var(--font-sans)",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
              }}
            >
              Gifting
            </div>
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 36,
                color: "var(--ink)",
                lineHeight: 1.1,
                margin: "10px 0 8px",
              }}
            >
              Send as Gifts
            </h1>
            <div style={{ fontSize: 15, color: "var(--ink-soft)" }}>
              One payment. Delivered to everyone.
            </div>
          </div>

          <StepIndicator step={currentStep} />

          <div style={{ marginTop: 40 }}>
            {currentStep === 1 && (
              <Step1Recipients
                recipients={recipients}
                addRecipient={addRecipient}
                updateRecipient={updateRecipient}
                deleteRecipient={deleteRecipient}
                onNext={() => setCurrentStep(2)}
              />
            )}
            {currentStep === 2 && (
              <Step2Assign
                cartItems={cartItems}
                recipients={recipients}
                assignments={routing.assignments}
                assignItem={routing.assignItem}
                unassignItem={routing.unassignItem}
                allAssigned={routing.allAssigned}
                unassignedCount={routing.unassignedCount}
                onNext={() => setCurrentStep(3)}
                onBack={() => setCurrentStep(1)}
              />
            )}
            {currentStep === 3 && (
              <Step3Review
                shipments={shipments}
                grandTotal={grandTotal}
                onNext={() => {
                  try {
                    sessionStorage.setItem(
                      "am_gift_checkout",
                      JSON.stringify({ shipments, grandTotal, savedAt: Date.now() }),
                    );
                  } catch {}
                  navigate({ to: "/checkout" });
                }}
                onBack={() => setCurrentStep(2)}
              />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
