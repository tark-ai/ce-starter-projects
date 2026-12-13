import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/category/CategoryView";
import { fetchCategoryPage } from "@/lib/server-fns/pages";

export const Route = createFileRoute("/category/$category")({
  // Head data is built on the server with the listing (see `fetchCategoryPage`).
  loader: async ({ params }) => {
    try {
      return await fetchCategoryPage({ data: params.category });
    } catch (error) {
      // biome-ignore lint/suspicious/noConsole: a failed listing must not go unnoticed
      console.error("Category page failed to load:", params.category, error);
      // The listing degrades to an empty grid rather than the error view; kept out of the index.
      return { skus: [], pagination: undefined, categoryName: undefined, seoHead: undefined };
    }
  },
  head: ({ loaderData }) =>
    loaderData?.seoHead ?? { meta: [{ name: "robots", content: "noindex, nofollow" }] },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { skus, pagination } = Route.useLoaderData();
  return <CategoryView categorySlug={category} initialSkus={skus} initialPagination={pagination} />;
}
