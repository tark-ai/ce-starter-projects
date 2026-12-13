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
      return {
        categories: [],
        skus: [],
        pagination: undefined,
        categoryName: undefined,
        categoryDescription: undefined,
        seoHead: undefined,
      };
    }
  },
  head: ({ loaderData }) =>
    loaderData?.seoHead ?? { meta: [{ name: "robots", content: "noindex, nofollow" }] },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useParams();
  const { categories, skus, pagination, categoryName, categoryDescription } = Route.useLoaderData();

  return (
    <CategoryView
      categorySlug={category}
      categoryName={categoryName}
      categoryDescription={categoryDescription}
      categories={categories}
      initialSkus={skus}
      initialPagination={pagination}
    />
  );
}
