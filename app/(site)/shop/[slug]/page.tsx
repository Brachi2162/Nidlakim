import { notFound } from "next/navigation";
import Store from "@/components/Store";
import PageHead from "@/components/PageHead";
import { catBySlug, CATS } from "@/lib/cats";

export function generateStaticParams() { return CATS.map((c) => ({ slug: c.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = catBySlug((await params).slug);
  return { title: c ? `${c.name} · נדלקים!` : "נדלקים!" };
}

export default async function Category({ params }: { params: Promise<{ slug: string }> }) {
  const c = catBySlug((await params).slug);
  if (!c) notFound();
  return (
    <>
      <PageHead title={c.name} sub={c.info} crumbs={[["קטלוג והזמנה", "/shop"], [c.name]]} />
      <Store category={c.name} />
    </>
  );
}
