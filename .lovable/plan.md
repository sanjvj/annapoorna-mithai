## Add "You may also like" to Checkout Page (standard mode only)

### Scope

Mirror the CartPage suggestions section on the CheckoutPage so customers can top up their order to unlock free-delivery / coupon thresholds without leaving checkout.

### Behavior

- **Standard checkout**: show the "You may also like" grid below the Order Summary (mobile) and below the Delivery Form (desktop), reusing the same `ProductCard` component and add-to-cart logic already used on `CartPage`.
- **Gift mode** (`am_gift_checkout` present in sessionStorage): hide the section entirely. `CheckoutPage` already detects gift mode via `GiftRecipientsSummary` — reuse that same flag to conditionally render.
- Suggestions exclude products already in the cart (same filter as CartPage).
- Adding an item updates the cart; `useCheckout` subtotal, discount eligibility, and delivery threshold recalculate automatically since they derive from `cartItems`.

### Files to change

- `src/pages/CheckoutPage.tsx` — import the suggestions block from CartPage (extract into a shared component) and render it conditionally when `!isGiftMode`.
- `src/components/checkout/SuggestedProducts.tsx` _(new)_ — extract the existing "You may also like" JSX + logic from `CartPage.tsx` into a reusable component so both pages stay in sync.
- `src/pages/CartPage.tsx` — replace inline suggestions block with `<SuggestedProducts />`.

### Non-goals

- No changes to coupon/delivery calculation logic.
- No changes to gift-mode flow.
- No new Shopify queries — reuses existing `useProducts` hook.
