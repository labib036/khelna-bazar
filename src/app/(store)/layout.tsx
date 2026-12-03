import { AdminPreviewBanner } from "@/components/store/admin-preview-banner";
import { AnnouncementBar } from "@/components/store/announcement-bar";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { MiniCartDrawer } from "@/components/store/mini-cart-drawer";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { CompareTray } from "@/components/store/compare-tray";
import { getPublicStoreSettings } from "@/server/services/settings-service";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getPublicStoreSettings();

  return (
    <div data-testid="storefront-shell" className="min-h-dvh flex flex-col overflow-x-hidden pb-20 md:pb-0">
      <AdminPreviewBanner />
      <AnnouncementBar settings={settings} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <MiniCartDrawer />
      <CompareTray />
      <MobileBottomNav />
    </div>
  );
}
