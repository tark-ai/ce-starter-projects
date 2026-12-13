import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/category/CategoryView";
import { fetchCategoryPage } from "@/lib/server-fns/pages";

export const Route = createFileRoute("/category/$category")({
  // Head data is built on the server with the listing (see `fetchCategoryPage`).
  loader: ({ params }) => fetchCategoryPage({ data: params.category }),
  head: ({ loaderData }) => loaderData?.seoHead ?? {},
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { skus, pagination } = Route.useLoaderData();
  return <CategoryView categorySlug={category} initialSkus={skus} initialPagination={pagination} />;
}
