import { Suspense } from "react";
import { EditProductView } from "@/components/admin/products/EditProductView";

async function EditProductLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProductView productId={id} />;
}

function EditProductSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E5DDD3]/60" />
      <div className="h-96 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
    </div>
  );
}

export default function EditProductPage({
  params,
}: PageProps<"/admin/products/[id]/edit">) {
  return (
    <Suspense fallback={<EditProductSkeleton />}>
      <EditProductLoader params={params} />
    </Suspense>
  );
}
