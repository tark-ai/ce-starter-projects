import { toast } from "@ce/little-things-ui/components/ui/sonner";
import type { WishlistItem } from "@commercengine/storefront";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { getSdk, onSessionChange, whenStorefrontReady } from "./storefront-client";

type OnAddListener = () => void;

interface WishlistContextValue {
  items: WishlistItem[];
  count: number;
  isLoading: boolean;
  isInWishlist: (productId: string, variantId?: string | null) => boolean;
  toggleWishlist: (productId: string, variantId?: string | null) => void;
  removeFromWishlist: (productId: string, variantId?: string | null) => void;
  onAdd: (listener: OnAddListener) => () => void;
}

interface WishlistTarget {
  productId: string;
  variantId?: string | null;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const WISHLIST_KEY = ["wishlist"];

// Module-level so every Astro island (Navigation, ProductContent, listings…) shares one
// add-listener registry. Each island mounts its own WishlistProvider, so a per-instance ref
// would never reach the nav's "open favorites drawer on add" listener from a product island.
const addListeners = new Set<OnAddListener>();

/**
 * Bumped whenever the session changes hands. A mutation that started under the previous
 * session must not write that session's list into the cache the new one reads from.
 */
let sessionGeneration = 0;

function getWishlistErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const hasShownQueryError = useRef(false);

  const { data, error, isLoading } = useQuery({
    queryKey: WISHLIST_KEY,
    queryFn: async () => {
      // Wait for bootstrap so the first wishlist read doesn't race session creation.
      await whenStorefrontReady();
      const { data, error } = await getSdk().cart.getWishlist();
      if (error) throw new Error(error.message);
      return data ?? { products: [] as WishlistItem[] };
    },
    staleTime: 30_000,
  });

  const items = data?.products ?? [];

  useEffect(() => {
    if (!error) {
      hasShownQueryError.current = false;
      return;
    }

    if (hasShownQueryError.current) return;

    hasShownQueryError.current = true;
    toast.error(getWishlistErrorMessage(error, "We couldn't load your wishlist."));
  }, [error]);

  // The list belongs to the session that read it. When the SDK ends that session (a rejected
  // refresh clears it) or a different shopper signs in or out, drop it and read the new one.
  useEffect(
    () =>
      onSessionChange(() => {
        sessionGeneration += 1;
        void queryClient.resetQueries({ queryKey: WISHLIST_KEY, exact: true });
      }),
    [queryClient]
  );

  const applyResult = useCallback(
    (result: { generation: number; data: { products: WishlistItem[] } | undefined }) => {
      if (result.generation !== sessionGeneration) {
        // Answered for a session that has since ended; read the current one instead.
        void queryClient.invalidateQueries({ queryKey: WISHLIST_KEY, exact: true });
        return false;
      }
      queryClient.setQueryData(WISHLIST_KEY, result.data);
      return true;
    },
    [queryClient]
  );

  const addMutation = useMutation({
    mutationFn: async ({ productId, variantId }: WishlistTarget) => {
      // Wait for bootstrap so the add doesn't race session creation.
      await whenStorefrontReady();
      // After the wait: the first anonymous session is minted during it, and that is the
      // session this request runs under.
      const generation = sessionGeneration;
      const { data, error } = await getSdk().cart.addToWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      return { generation, data };
    },
    onSuccess: (result) => {
      if (!applyResult(result)) return;
      for (const fn of addListeners) fn();
    },
    onError: (mutationError) => {
      toast.error(
        getWishlistErrorMessage(mutationError, "We couldn't add this item to your wishlist.")
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: async ({ productId, variantId }: WishlistTarget) => {
      // Wait for bootstrap so the remove doesn't race session creation.
      await whenStorefrontReady();
      // After the wait: the first anonymous session is minted during it, and that is the
      // session this request runs under.
      const generation = sessionGeneration;
      const { data, error } = await getSdk().cart.removeFromWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      return { generation, data };
    },
    onSuccess: (result) => {
      applyResult(result);
    },
    onError: (mutationError) => {
      toast.error(
        getWishlistErrorMessage(mutationError, "We couldn't remove this item from your wishlist.")
      );
    },
  });

  const isInWishlist = useCallback(
    (productId: string, variantId?: string | null) =>
      items.some((item) => {
        if (item.product_id !== productId) return false;
        if (!variantId) return true;
        return item.variant_id === variantId;
      }),
    [items]
  );

  const toggleWishlist = useCallback(
    (productId: string, variantId?: string | null) => {
      if (isInWishlist(productId, variantId)) {
        removeMutation.mutate({ productId, variantId });
      } else {
        addMutation.mutate({ productId, variantId });
      }
    },
    [isInWishlist, addMutation, removeMutation]
  );

  const removeFromWishlist = useCallback(
    (productId: string, variantId?: string | null) => {
      removeMutation.mutate({ productId, variantId });
    },
    [removeMutation]
  );

  const onAdd = useCallback((listener: OnAddListener) => {
    addListeners.add(listener);
    return () => {
      addListeners.delete(listener);
    };
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      count: items.length,
      isLoading,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
      onAdd,
    }),
    [items, isLoading, isInWishlist, toggleWishlist, removeFromWishlist, onAdd]
  );

  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
