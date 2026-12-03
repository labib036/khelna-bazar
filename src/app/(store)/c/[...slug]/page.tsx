import { notFound } from "next/navigation";
import { getProducts, getCategories } from "@/server/services/product-service";
import { ProductListing } from "@/components/store/product-listing";
import { Metadata } from "next";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    return [{ slug: ["all"] }, ...categories.map((c) => ({ slug: [c.slug] }))];
  } catch {
    return [{ slug: ["all"] }];
  }
}

interface CategoryPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const currentSlug = slug[slug.length - 1];

  if (currentSlug === "all") {
    return {
      title: "All Toys & Games",
      description: "Browse our complete catalog of certified safe toys, STEM kits, building blocks, and plushies.",
    };
  }

  const categories = await getCategories();
  const category = categories.find((c) => c.slug === currentSlug);

  return {
    title: category ? category.name : "Category",
    description: category?.description || "Browse toys on Khelna Bazar.",
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const currentSlug = slug[slug.length - 1];
  const isAll = currentSlug === "all";

  const [categories, { products }] = await Promise.all([
    getCategories(),
    getProducts({
      category: isAll ? undefined : currentSlug,
      limit: 48,
    }),
  ]);

  const category = categories.find((c) => c.slug === currentSlug);

  return (
    <ProductListing
      initialProducts={products}
      title={isAll ? "All Toys & Games" : category?.name || "Toys Collection"}
      description={
        isAll
          ? "Browse our full collection of safe, engaging, and creative toys with nationwide Cash on Delivery."
          : (category?.description || undefined)
      }
      categorySlug={currentSlug}
    />
  );
}
