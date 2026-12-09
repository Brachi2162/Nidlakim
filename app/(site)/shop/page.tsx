import Store from "@/components/Store";

export const metadata = { title: "קטלוג והזמנה · נדלקים!" };

export default function Shop() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <div className="crumbs"><a href="/">ראשי</a> / קטלוג והזמנה</div>
        <h1>קטלוג והזמנה</h1>
        <p>בוחרים תאריך, רואים מה פנוי, ומזמינים פריטים או חבילה שלמה.</p>
      </div></div>
      <Store />
    </>
  );
}
