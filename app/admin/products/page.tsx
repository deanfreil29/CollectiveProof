import type { Metadata } from "next";

import { DeskState, ProductEditor } from "@/components/admin-desk";
import { loadStaff } from "@/lib/admin/load";

import { shareMeta } from "@/lib/seo";

export const metadata: Metadata = shareMeta("Affiliate products", "Collective Proof admin: affiliate products.");

type Product = {
  id: string;
  name: string;
  url: string;
  disclosure: string;
  mission: string | null;
  clicks: number;
};

export default async function AdminProductsPage() {
  const loaded = await loadStaff("staff_products");

  if (loaded.state !== "ready") {
    return <DeskState state={loaded.state} message={loaded.data.message} />;
  }

  const products = Array.isArray(loaded.data.products) ? (loaded.data.products as Product[]) : [];

  return (
    <div className="stack">
      <h1>Affiliate products</h1>
      <p>These stay off challenge pages until the affiliate phase.</p>
      <ProductEditor />
      {products.map((product) => (
        <div key={product.id} className="stack">
          <p>
            {product.clicks} {product.clicks === 1 ? "click" : "clicks"}
          </p>
          <ProductEditor product={product} />
        </div>
      ))}
    </div>
  );
}
