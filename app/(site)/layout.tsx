import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const safe = { business_name: "נדלקים!", tagline: "השמחה שלך, באור אחר", phone: "", email: "", min_order: "", area: "", ...s };
  return (
    <>
      <SiteHeader phone={safe.phone} area={safe.area} />
      {children}
      <SiteFooter s={safe} />
    </>
  );
}
