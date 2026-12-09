import Store from "@/components/Store";
import PageHead from "@/components/PageHead";
import { PACKAGES } from "@/lib/cats";

export const metadata = { title: "חבילות משתלמות · נדלקים!" };

export default function Packages() {
  return (
    <>
      <PageHead title="חבילות משתלמות" sub="הכול מוכן מראש. בוחרים חבילה ונדלקים." crumbs={[["קטלוג והזמנה", "/shop"], ["חבילות משתלמות"]]} />
      <Store category={PACKAGES} />
    </>
  );
}
