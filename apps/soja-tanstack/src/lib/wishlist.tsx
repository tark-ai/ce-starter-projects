import { createSerialQueue } from "@ce/soja-shared/lib/async-queue";
import type { SojaWishlistPanel } from "@ce/soja-shared/lib/wishlist";
import { toast } from "@ce/soja-ui/components/ui/sonner";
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

interface WishlistContextValue extends SojaWishlistPanel {
  isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

const WISHLIST_KEY = ["wishlist"];

const enqueue = createSerialQueue();

interface WishlistTarget {
  productId: string;
  variantId?: string | null;
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    const { message } = error as { message: unknown };
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

function containsItem(
  items: WishlistItem[],
  productId: string,
  variantId?: string | null
): boolean {
  return items.some((item) => {
    if (item.product_id !== productId) return false;
    return variantId ? item.variant_id === variantId : true;
  });
}

interface WishlistResponse {
  data: { products: WishlistItem[] } | null;
  error: ApiErrorResponse | null;
  response: Response;
}

/**
 * Runs a favourites call on the browser session (`clientStorefront()`).
 *
 * A 401 means storefront-sdk ended a session the API refused: 0.17 clears it after a definitive
 * refresh rejection, and `onTokensCleared` has already told the provider. The previous identity's
 * favourites went with it, so the call continues on the session that replaces it, or, for a
 * removal, reports the new, empty list.
 */
async function onBrowserSession(
  call: () => Promise<WishlistResponse>,
  fallback: string,
  { repeatOnNewSession }: { repeatOnNewSession: boolean }
): Promise<WishlistItem[]> {
  await ensureClientSessionBootstrapped();
  let result = await call();

  if (result.error && result.response.status === 401) {
    await ensureClientSessionBootstrapped();
    if (!repeatOnNewSession) return [];
    result = await call();
  }

  if (result.error) throw new Error(result.error.message || fallback);
  return result.data?.products ?? [];
}

function fetchWishlist() {
  return onBrowserSession(
    () => storefront.clientStorefront().cart.getWishlist(),
    "We couldn't load your favourites.",
    { repeatOnNewSession: true }
  );
}

function addToWishlist({ productId, variantId }: WishlistTarget) {
  return onBrowserSession(
    () =>
      storefront
        .clientStorefront()
        .cart.addToWishlist({ product_id: productId, variant_id: variantId ?? null }),
    // Empty, as the error is rewrapped with a direction-specific message.
    "",
    { repeatOnNewSession: true }
  );
}

function removeWishlistItem({ productId, variantId }: WishlistTarget) {
  return onBrowserSession(
    () =>
      storefront
        .clientStorefront()
        .cart.removeFromWishlist({ product_id: productId, variant_id: variantId ?? null }),
    "",
    { repeatOnNewSession: false }
  );
}

/** Carries the direction out of the queue: onError cannot tell which branch ran. */
class WishlistToggleError extends Error {
  constructor(
    cause: unknown,
    readonly adding: boolean
  ) {
    // Empty fallback so onError still picks the direction-specific message.
    super(errorMessage(cause, ""));
  }
}

/** The call throws bare, so the direction is reattached on the way out. */
async function sendToggle(adding: boolean, target: WishlistTarget) {
  try {
    return adding ? await addToWishlist(target) : await removeWishlistItem(target);
  } catch (cause) {
    throw new WishlistToggleError(cause, adding);
  }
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
  // Checked again after every wait inside the queue: a session change while an operation waited
  // would send its next request to the replacement identity's list.
  const assertSession = (generation: number) => {
    if (generation !== sessionGeneration.current) throw new Error("Session changed");
  };
  const addListeners = useRef(new Set<() => void>());
  const reportedQueryError = useRef(false);
  // The last list the server confirmed, written inside the queue so the next queued
  // operation sees it. Reading react-query's cache here would race: setQueryData runs
  // in onSuccess, which is not ordered against the queue handing off to the next op.
  const confirmed = useRef<WishlistItem[] | null>(null);

  const { data, error, isLoading } = useQuery({
    queryKey: WISHLIST_KEY,
    // Through the queue as well: a mutation's fresh list would otherwise be
    // overwritten by an initial read that started earlier and landed later.
    queryFn: () =>
      enqueue(async () => {
        const products = await fetchWishlist();
        confirmed.current = products;
        return products;
      }),
    // The session lives in the browser.
    enabled: typeof window !== "undefined",
  });

  const items = data ?? [];

  useEffect(() => {
    if (!error) {
      reportedQueryError.current = false;
      return;
    }
    if (reportedQueryError.current) return;
    reportedQueryError.current = true;
    toast.error(errorMessage(error, "We couldn't load your favourites."));
  }, [error]);

  useEffect(
    () =>
      onSessionChange(() => {
        sessionGeneration.current += 1;
        // At once, so an operation queued before this change cannot pick its direction from the
        // previous identity's list; and through the queue, so one already running cannot write
        // that list back after the reset.
        confirmed.current = null;
        void enqueue(async () => {
          confirmed.current = null;
        });
        void queryClient.resetQueries({ queryKey: WISHLIST_KEY, exact: true });
      }),
    [queryClient]
  );

  // Deciding add-vs-remove outside the queue reads a snapshot the pending operation
  // has not updated yet, so two rapid clicks pick the same branch twice.
  const toggleMutation = useMutation({
    mutationFn: ({ productId, variantId }: WishlistTarget) => {
      const generation = sessionGeneration.current;
      return enqueue(async () => {
        // Queued before a session change: its target and direction belong to the previous
        // identity. Dropped; onError sees the stale generation and reloads the list instead.
        assertSession(generation);
        if (!confirmed.current) {
          // Guessing the direction against an unknown list would send an add for an
          // item that is already saved, leaving no way to remove it.
          let list: WishlistItem[];
          try {
            list = await fetchWishlist();
          } catch (cause) {
            const intended = !containsItem(items, productId, variantId);
            throw new WishlistToggleError(cause, intended);
          }
          // Read under the previous identity: neither the list nor the direction applies now.
          assertSession(generation);
          confirmed.current = list;
        }

        const adding = !containsItem(confirmed.current, productId, variantId);
        try {
          const result = await sendToggle(adding, { productId, variantId });

          confirmed.current = result;
          return { result, adding };
        } catch (cause) {
          // A lost response may still have committed, so the snapshot can no longer
          // pick the next direction; force a fresh read.
          confirmed.current = null;
          throw cause;
        }
      });
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: ({ result, adding }, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, result);
      if (!adding) return;
      for (const listener of addListeners.current) listener();
    },
    onError: (mutationError, _variables, generation) => {
      if (isStale(generation)) return;
      // The write may have landed anyway, so resync rather than leave the list diverged.
      queryClient.invalidateQueries({ queryKey: WISHLIST_KEY });
      const removing = mutationError instanceof WishlistToggleError && !mutationError.adding;
      toast.error(
        errorMessage(
          mutationError,
          removing
            ? "We couldn't remove this from your favourites."
            : "We couldn't save this to your favourites."
        )
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: ({ productId, variantId }: WishlistTarget) => {
      const generation = sessionGeneration.current;
      return enqueue(async () => {
        // Queued before a session change: its target and direction belong to the previous
        // identity. Dropped; onError sees the stale generation and reloads the list instead.
        assertSession(generation);
        try {
          const result = await removeWishlistItem({ productId, variantId });
          confirmed.current = result;
          return result;
        } catch (cause) {
          // Same as the toggle: a lost response may still have removed the item.
          confirmed.current = null;
          throw cause;
        }
      });
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: (result, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, result);
    },
    onError: (mutationError, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.invalidateQueries({ queryKey: WISHLIST_KEY });
      toast.error(errorMessage(mutationError, "We couldn't remove this from your favourites."));
    },
  });

  // Display only: the rendered snapshot, never the toggle decision.
  const isInWishlist = useCallback(
    (productId: string, variantId?: string | null) => containsItem(items, productId, variantId),
    [items]
  );

  const onToggleWishlist = useCallback(
    (productId: string, variantId?: string | null) => {
      toggleMutation.mutate({ productId, variantId });
    },
    [toggleMutation]
  );

  const removeFromWishlist = useCallback(
    (productId: string, variantId?: string | null) => {
      removeMutation.mutate({ productId, variantId });
    },
    [removeMutation]
  );

  const registerOnAdd = useCallback((listener: () => void) => {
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
      onToggleWishlist,
      removeFromWishlist,
      registerOnAdd,
    }),
    [items, isLoading, isInWishlist, onToggleWishlist, removeFromWishlist, registerOnAdd]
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
