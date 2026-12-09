import Store from "@/components/Store";
import PageHead from "@/components/PageHead";

export const metadata = { title: "קטלוג והזמנה · נדלקים!" };

export default function Shop() {
  return (
    <>
      <PageHead title="קטלוג והזמנה" sub="בוחרים תאריך, רואים מה פנוי, ומזמינים פריטים או חבילה שלמה." crumbs={[["קטלוג והזמנה"]]} />
      <Store />
    </>
  );
}
