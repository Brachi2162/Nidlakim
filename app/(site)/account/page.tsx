import Account from "@/components/Account";

export const metadata = { title: "האזור האישי · נדלקים!", robots: { index: false } };

export default function Page() {
  return (
    <>
      <div className="pagehead"><div className="wrap">
        <div className="crumbs"><a href="/">ראשי</a> / האזור האישי</div>
        <h1>האזור האישי</h1>
        <p>ההזמנות שלך, הפרטים שלך, ושם המשתמש והסיסמה.</p>
      </div></div>
      <Account />
    </>
  );
}
