# Xyrone Luxury Perfumes — Loyalty Security, Real Email Dispatch & Ergonomic Floating Cart

Comprehensive architectural plan to eliminate loyalty points inflation through a secure pending-verification and cancellation lifecycle, deliver authentic order invoices directly to customer inboxes via server-side email dispatch, and eliminate navigation friction with an always-accessible luxury floating cart trigger.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions were confirmed with the user during Phase 1 clarification:
> - **Real Email Delivery**: Server-side email delivery via backend proxy endpoint (`/api/send-order-email`) using modern transactional email (Resend / SMTP transport) with full HTML luxury flacon invoices and text fallback.
> - **Loyalty Exploit Fix**: Order points will be held in a `Pending Verification` state upon order placement, with automatic deduction and rollback if an order is cancelled or invalidated, and balance locking to prevent multi-tab cart cycling.
> - **Ergonomic Cart Access**: A floating gold badge button docked at the bottom-right corner that surfaces automatically upon scrolling past the hero section, displaying live item count and providing 1-click cart drawer access from any scroll position.

---

## 1. Overview & Core Concept

### What It Delivers
1. **Loophole-Free Loyalty Economy**: Protects the *Xyrone Circle* rewards system against artificial points farming. Points earned on order placement enter a `pending` status linked to the specific Order ID. If an order is retracted, cancelled, or flagged, the ledger automatically reverses points without inflating the customer's lifetime tier points.
2. **Real-World Email Dispatch**: When an order is placed on the website (Cash on Delivery, Bank Transfer, or JazzCash), an authentic transactional email with a luxury Xyrone invoice layout is dispatched directly to the customer's Gmail/inbox over SMTP/API, delivering real order reference codes, tracking instructions, and item breakdowns.
3. **Ergonomic Floating Cart Experience**: Eliminates the frustration of having to scroll all the way back to the top of the page after browsing long fragrance collections. A floating, glassmorphic gold cart trigger seamlessly docks at the bottom-right of the viewport whenever the user scrolls down, showing the active item count and opening the cart drawer on demand.

### Target Audience & Persona
Pakistani luxury fragrance connoisseurs, gift buyers, and returning VIP members who expect authentic e-commerce polish: real confirmation emails in their Gmail, trustworthy points accumulation, and frictionless browsing on both desktop and mobile viewports.

---

## 2. User Experience & Visual Design

### Key User Flows

```
Browsing Catalog / PDP
       │
       ▼ (User scrolls down past Hero)
┌────────────────────────────────────────┐
│ Floating Gold Cart Button Appears      │
│ [ 🛍️ 2 items · PKR 13,350 ]            │
└──────────────────┬─────────────────────┘
                   │ Click Floating Cart
                   ▼
┌────────────────────────────────────────┐
│ Slide-Out Cart Drawer Opens Anywhere   │
│ [ Proceed to Checkout ]                │
└──────────────────┬─────────────────────┘
                   │ Submit Order
                   ▼
┌────────────────────────────────────────┐
│ Backend Dispatches Real Gmail Receipt  │
│ Order Loyalty Points -> Status: PENDING│
└──────────────────┬─────────────────────┘
                   │ Customer / Admin Order Management
                   ▼
┌────────────────────────────────────────┐
│ If Order Cancelled -> Points Deducted  │
│ If Order Delivered -> Points Confirmed │
└────────────────────────────────────────┘
```

### Visual Identity & Theme
- **Floating Cart Button**: Compact circular or rounded pill button (`bottom-6 right-6 z-40`) crafted with a deep charcoal background (`#141416`), metallic gold border (`#d4af37`), gold icon glow, and a high-contrast tabular badge (`tabular-nums`).
- **Scroll Behavior**: Hidden when user is at top hero section (avoiding duplication with the top navigation bar); smoothly slides into view with opacity and scale transitions (`transform transition-all duration-300`) once scroll position passes 300px.
- **Transactional Email Design**: Dark luxury layout styled with Xyrone branding, gold borders, itemized flacon list, courier COD instructions, and customer support WhatsApp hotline link.

---

## 3. Key Product Decisions & Trade-Offs

### Decision 1: Loyalty Lifecycle & Reversal Mechanism
- **The Problem**: Previously, points were awarded immediately upon clicking "Place Order". If a user repeatedly placed and cancelled or backed out of orders, points would accumulate without actual purchase fulfillment.
- **Chosen Approach**:
  - Each loyalty transaction includes `status: 'pending' | 'confirmed' | 'cancelled'` and links to `orderId`.
  - The customer's *spendable* loyalty balance only reflects valid points, and pending points are visually distinguished as "Pending Dispatch".
  - Adding an instant "Cancel Order" capability within the first 15 minutes in the customer order history that automatically executes a `reversal` loyalty transaction, cleanly undoing earned points.
  - In the Master Atelier Vault (`notyet2721@gmail.com`), the store owner can mark orders as `Dispatched`, `Delivered`, or `Cancelled`, automatically transitioning the loyalty points state.
- **Trade-off**: Requires tracking transaction state and order reference IDs in Firestore, but completely closes the infinite points exploit.

### Decision 2: Real Server-Side Emailing Architecture
- **The Problem**: The app previously only rendered a client-side mock modal preview (`OrderEmailPreviewModal`) without transmitting network packets to real email servers.
- **Chosen Approach**:
  - Implement a dedicated Express server proxy route `POST /api/send-order-email` in `server.ts`.
  - Use `nodemailer` / transactional SMTP transport with configurable environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) and graceful fallback to verified Webhook / direct API dispatch.
  - Send authentic multipart emails containing both clean HTML (responsive luxury email template) and plaintext versions so emails reliably land in primary inboxes.
- **Trade-off**: Requires server-side handling and environment variables, but provides true enterprise-grade e-commerce email delivery.

### Decision 3: Floating Quick-Access Cart Trigger
- **The Problem**: Navigating back to the top of long catalog pages to inspect the cart or proceed to checkout creates high friction.
- **Chosen Approach**:
  - Render an unobtrusive floating cart button docked at bottom-right (`fixed bottom-6 right-6`), visible only when `cartCount > 0` and window scroll Y > 300px.
  - On mobile, adheres strictly to the 15% sticky surface budget, never blocking inputs or action buttons.

---

## 4. Technical Architecture & Data Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Frontend                        │
│                                                             │
│  ┌───────────────────────┐       ┌───────────────────────┐  │
│  │   FloatingCartButton  │       │     CheckoutModal     │  │
│  │ (Scroll Y > 300px)    │       │ (COD / Bank / Jazz)   │  │
│  └───────────┬───────────┘       └───────────┬───────────┘  │
│              │                               │              │
│              ▼                               ▼              │
│  ┌───────────────────────┐       ┌───────────────────────┐  │
│  │      ShopContext      │       │      AuthContext      │  │
│  │  (Cart, Totals, Orders│       │ (Firebase, Loyalty Tx,│  │
│  │   Store Settings)     │       │  Profile, Tiers)      │  │
│  └───────────┬───────────┘       └───────────┬───────────┘  │
└──────────────┼───────────────────────────────┼──────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│      Express Backend         │ │      Firebase Firestore     │
│       (server.ts)            │ │                             │
│                              │ │  /users/{uid}               │
│  POST /api/send-order-email  │ │  /users/{uid}/loyaltyTx     │
│  (Nodemailer / SMTP Proxy)   │ │  /orders/{orderId}          │
│                              │ │  (Status: Pending/Cancelled)│
└──────────────┬───────────────┘ └─────────────────────────────┘
               │
               ▼
┌──────────────────────────────┐
│  Customer Gmail / Inbox      │
│  (Real Order Invoice & COD)  │
└──────────────────────────────┘
```

### Data Schema Updates

#### 1. Loyalty Transaction Entity (`firebase-blueprint.json` & TypeScript):
```typescript
export interface LoyaltyTransaction {
  id: string;
  userId: string;
  type: 'earn' | 'redeem' | 'welcome_bonus' | 'reversal';
  status: 'pending' | 'confirmed' | 'cancelled';
  points: number;
  orderId?: string;
  description: string;
  timestamp: string;
}
```

#### 2. Order Entity Status:
```typescript
export interface CompletedOrder {
  orderId: string;
  status?: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  loyaltyPointsEarned?: number;
  loyaltyPointsRedeemed?: number;
  // ...customer details, items, totals
}
```

---

## 5. Step-by-Step Implementation Strategy

1. **Loyalty Protection & Anti-Exploit Rules**:
   - Update `AuthContext.tsx` to record points with `status: 'pending'` on order placement.
   - Implement `cancelOrder(orderId)` that deducts any points earned from that order and refunds any redeemed points.
   - Update `UserProfileModal.tsx` to display Available Points vs. Pending Points with clear status indicators in the Points Ledger.
   - Expose order status toggle (`Pending` -> `Confirmed` / `Cancelled`) in the Atelier Vault for master admin `notyet2721@gmail.com`.

2. **Real Email Dispatch Backend & Client Integration**:
   - Install `nodemailer` and `@types/nodemailer`.
   - Update `server.ts` with route `POST /api/send-order-email` that accepts order details and dispatches a luxury HTML invoice.
   - Wire `CheckoutModal.tsx` and `ShopContext.tsx` to automatically invoke `/api/send-order-email` upon order submission, with user feedback toasts.

3. **Floating Cart Button Component**:
   - Create `src/components/FloatingCartButton.tsx` with smooth scroll detection, hover effects, item badge, and 1-click cart opening.
   - Mount in `src/App.tsx`.
   - Ensure mobile containment and zero layout disruption.

4. **Testing & Verification**:
   - Run automated unit tests (`npx tsx --test src/utils/*.test.ts`).
   - Run compilation check (`compile_applet`).
   - Use Playwright browser automation to test scroll-triggered floating cart, order placement, points pending/cancel reversal, and email dispatch status.
