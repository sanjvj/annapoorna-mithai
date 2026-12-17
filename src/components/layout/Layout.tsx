import { type ReactNode } from "react";
import { PromoBanner } from "./PromoBanner";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { FestivalBanner } from "@/components/personalization/FestivalBanner";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <a href="#main-content" className="am-skip-link">
        Skip to main content
      </a>
      <PromoBanner />
      <FestivalBanner />
      <Header />
      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
