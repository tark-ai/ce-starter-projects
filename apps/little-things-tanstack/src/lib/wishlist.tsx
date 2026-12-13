import { toast } from "@ce/little-things-ui/components/ui/sonner";
import type { ApiErrorResponse, WishlistItem } from "@commercengine/storefront";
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
import { ensureClientSessionBootstrapped } from "./session-bootstrap";
import { onSessionChange, storefront } from "./storefront";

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

const WishlistContext = createContext<WishlistContextValue | null>(null);
const WISHLIST_KEY = ["wishlist"];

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

interface WishlistTarget {
  productId: string;
  variantId?: string | null;
}

interface WishlistResponse {
  data: { products: WishlistItem[] } | null;
  error: ApiErrorResponse | null;
  response: Response;
}

/**
 * Runs a wishlist call on the browser session (`clientStorefront()`).
 *
 * A 401 means storefront-sdk ended a session the API refused: 0.17 clears it after a definitive
 * refresh rejection, and `onTokensCleared` has already told the provider. The previous identity's
 * list went with it, so the call continues on the session that replaces it, or, for a removal,
 * reports the new, empty list.
 */
async function onBrowserSession(
  call: () => Promise<WishlistResponse>,
  fallback: string,
  { repeatOnNewSession, onReplaced }: { repeatOnNewSession: boolean; onReplaced?: () => void }
): Promise<WishlistItem[]> {
  await ensureClientSessionBootstrapped();
  let result = await call();

  if (result.error && result.response.status === 401) {
    await ensureClientSessionBootstrapped();
    onReplaced?.();
    if (!repeatOnNewSession) return [];
    result = await call();
  }

  if (result.error) throw new Error(result.error.message || fallback);
  return result.data?.products ?? [];
}

function fetchWishlist() {
  return onBrowserSession(
    () => storefront.clientStorefront().cart.getWishlist(),
    "We couldn't load your wishlist.",
    { repeatOnNewSession: true }
  );
}

function addToWishlist({ productId, variantId }: WishlistTarget, onReplaced?: () => void) {
  return onBrowserSession(
    () =>
      storefront
        .clientStorefront()
        .cart.addToWishlist({ product_id: productId, variant_id: variantId ?? null }),
    "We couldn't add this item to your wishlist.",
    { repeatOnNewSession: true, onReplaced }
  );
}

function removeWishlistItem({ productId, variantId }: WishlistTarget, onReplaced?: () => void) {
  return onBrowserSession(
    () =>
      storefront
        .clientStorefront()
        .cart.removeFromWishlist({ product_id: productId, variant_id: variantId ?? null }),
    "We couldn't remove this item from your wishlist.",
    { repeatOnNewSession: false, onReplaced }
  );
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // Bumped on every session change. A mutation that started under an earlier session answers for
  // an identity no longer on screen: its list is not applied and its failure is not reported;
  // the current list is read again instead.
  const sessionGeneration = useRef(0);
  const isStale = (generation: number | undefined) => {
    if (generation === sessionGeneration.current) return false;
    void queryClient.invalidateQueries({ queryKey: WISHLIST_KEY, exact: true });
    return true;
  };
  // The generation a mutation's answer belongs to: the session it started on or, after a 401,
  // the session that replaced it (see `onBrowserSession`), whose answer is current.
  const onCurrentSession =
    (call: (target: WishlistTarget, onReplaced: () => void) => Promise<WishlistItem[]>) =>
    async (target: WishlistTarget) => {
      let generation = sessionGeneration.current;
      const items = await call(target, () => {
        generation = sessionGeneration.current;
      });
      return { items, generation };
    };
  const addListeners = useRef(new Set<OnAddListener>());
  const hasShownQueryError = useRef(false);
  const isClient = typeof window !== "undefined";

  const { data, error, isLoading } = useQuery({
    queryKey: WISHLIST_KEY,
    queryFn: fetchWishlist,
    // The session lives in the browser.
    enabled: isClient,
  });

  const items = data ?? [];

  useEffect(() => {
    if (!error) {
      hasShownQueryError.current = false;
      return;
    }

    if (hasShownQueryError.current) return;

    hasShownQueryError.current = true;
    toast.error(getWishlistErrorMessage(error, "We couldn't load your wishlist."));
  }, [error]);

  // A sign-in or sign-out through checkout, or a session storefront-sdk ended: the list on screen
  // belongs to the previous identity, so drop it and load the new one.
  useEffect(
    () =>
      onSessionChange(() => {
        sessionGeneration.current += 1;
        void queryClient.resetQueries({ queryKey: WISHLIST_KEY, exact: true });
      }),
    [queryClient]
  );

  const addMutation = useMutation({
    mutationFn: onCurrentSession(addToWishlist),
    onMutate: () => sessionGeneration.current,
    onSuccess: ({ items, generation }) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, items);
      for (const fn of addListeners.current) fn();
    },
    onError: (mutationError, _variables, generation) => {
      if (isStale(generation)) return;
      toast.error(
        getWishlistErrorMessage(mutationError, "We couldn't add this item to your wishlist.")
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: onCurrentSession(removeWishlistItem),
    onMutate: () => sessionGeneration.current,
    onSuccess: ({ items, generation }) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, items);
    },
    onError: (mutationError, _variables, generation) => {
      if (isStale(generation)) return;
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
    addListeners.current.add(listener);
    return () => {
      addListeners.current.delete(listener);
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
