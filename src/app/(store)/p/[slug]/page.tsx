import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/server/services/product-service";
import { getPublicStoreSettings } from "@/server/services/settings-service";
import { ProductDetailView } from "@/components/store/product-detail-view";
import { Metadata } from "next";

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const { products } = await getProducts({ limit: 100 });
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Toy Not Found",
    };
  }

  return {
    title: product.name,
    description: product.shortDesc,
    openGraph: {
      title: product.name,
      description: product.shortDesc,
      images: [
        {
          url: product.images[0],
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, publicSettings] = await Promise.all([
    getProductBySlug(slug),
    getPublicStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  // Fetch related products in the same category
  const { products: relatedProducts } = await getProducts({
    category: product.categorySlug,
    limit: 4,
  });

  return (
    <ProductDetailView
      product={product}
      relatedProducts={relatedProducts.filter((p) => p.id !== product.id)}
      initialSettings={publicSettings}
    />
  );
}
