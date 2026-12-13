import type { SojaProductDetail } from "@ce/soja-shared/lib/product-meta";
import type {
  Category,
  Item,
  Pagination,
  Product,
  SearchProductsBody,
} from "@commercengine/storefront";
import { useQuery } from "@tanstack/react-query";
import { publicSdk } from "./storefront";

// --- List Products (simple listing, e.g. home featured row) ---

interface UseProductsOptions {
  page?: number;
  limit?: number;
  category_id?: string[];
  enabled?: boolean;
}

interface UseProductsResult {
  products: Product[];
  pagination: Pagination | undefined;
  isLoading: boolean;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsResult {
  const { page = 1, limit = 6, category_id, enabled = true } = options;

  const query = useQuery({
    queryKey: ["products", { page, limit, category_id }],
    queryFn: async () => {
      const { data, error } = await publicSdk.catalog.listProducts({ page, limit, category_id });
      if (error) throw new Error(error.message);
      return data;
    },
    enabled,
  });

  return {
    products: query.data?.products ?? [],
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
  };
}

// --- List SKUs (flat listing, e.g. the home rows) ---

interface UseListSkusOptions {
  page?: number;
  limit?: number;
  category_id?: string[];
  enabled?: boolean;
}

interface UseListSkusResult {
  skus: Item[];
  pagination: Pagination | undefined;
  isLoading: boolean;
}

export function useListSkus(options: UseListSkusOptions = {}): UseListSkusResult {
  const { page = 1, limit = 20, category_id, enabled = true } = options;

  const rqQuery = useQuery({
    queryKey: ["listSkus", { page, limit, category_id }],
    queryFn: async () => {
      const { data, error } = await publicSdk.catalog.listSkus({ page, limit, category_id });
      if (error) throw new Error(error.message);
      return data;
    },
    enabled,
  });

  return {
    skus: rqQuery.data?.skus ?? [],
    pagination: rqQuery.data?.pagination,
    isLoading: rqQuery.isLoading,
  };
}

// --- Search Products (query, category filter, sort) ---

interface UseSearchProductsOptions {
  query?: string;
  page?: number;
  limit?: number;
  filter?: SearchProductsBody["filter"];
  sort?: SearchProductsBody["sort"];
  enabled?: boolean;
}

interface UseSearchProductsResult {
  skus: Item[];
  pagination: Pagination | undefined;
  isLoading: boolean;
}

export function useSearchProducts(options: UseSearchProductsOptions = {}): UseSearchProductsResult {
  const { query: searchQuery = "", page = 1, limit = 20, filter, sort, enabled = true } = options;

  const rqQuery = useQuery({
    queryKey: ["searchProducts", { searchQuery, page, limit, filter, sort }],
    queryFn: async () => {
      const body: SearchProductsBody = { query: searchQuery, page, limit };
      if (filter) body.filter = filter;
      if (sort) body.sort = sort;

      const { data, error } = await publicSdk.catalog.searchProducts(body);
      if (error) throw new Error(error.message);
      return data;
    },
    enabled,
  });

  return {
    skus: rqQuery.data?.skus ?? [],
    pagination: rqQuery.data?.pagination,
    isLoading: rqQuery.isLoading,
  };
}

// --- Similar Products ---

interface UseSimilarProductsResult {
  items: Item[];
  isLoading: boolean;
}

export function useSimilarProducts(productId: string): UseSimilarProductsResult {
  const query = useQuery({
    queryKey: ["similarProducts", productId],
    queryFn: async () => {
      const { data, error } = await publicSdk.catalog.listSimilarProducts({
        product_id: [productId],
      });
      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!productId,
  });

  return {
    items: query.data?.products ?? [],
    isLoading: query.isLoading,
  };
}

// --- Product Detail (by slug or ID) ---

interface UseProductDetailResult {
  // Wider than `Product`: getProductDetail also returns the long-form `description`.
  product: SojaProductDetail | undefined;
  isLoading: boolean;
  /** The read failed (not a 404), so the product may well exist: the page asks to try again. */
  isError: boolean;
}

export function useProductDetail(slug: string): UseProductDetailResult {
  const query = useQuery({
    queryKey: ["productDetail", slug],
    queryFn: async () => {
      const { data, error, response } = await publicSdk.catalog.getProductDetail({
        product_id: slug,
      });
      // A confirmed absence is an answer, not a failure to retry.
      if (response.status === 404) return null;
      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!slug,
  });

  return {
    product: query.data?.product,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

// --- Categories ---

interface UseCategoriesResult {
  categories: Category[];
  isLoading: boolean;
}

export function useCategories(): UseCategoriesResult {
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await publicSdk.catalog.listCategories();
      if (error) throw new Error(error.message);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    categories: query.data?.categories ?? [],
    isLoading: query.isLoading,
  };
}
