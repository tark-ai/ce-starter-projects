import { createSerialQueue } from "@ce/soja-shared/lib/async-queue";
import type { SojaWishlistPanel } from "@ce/soja-shared/lib/wishlist";
import { toast } from "@ce/soja-ui/components/ui/sonner";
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
import { onSessionChange, sdk, whenStorefrontReady } from "./storefront";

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
        try {
          await whenStorefrontReady();
          const { data, error } = await sdk.cart.getWishlist();
          if (error) throw new Error(error.message);
          confirmed.current = data?.products ?? [];
          return data ?? { products: [] as WishlistItem[] };
        } catch (cause) {
          confirmed.current = null;
          throw cause;
        }
      }),
  });

  const items = data?.products ?? [];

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
        await whenStorefrontReady();
        assertSession(generation);

        if (!confirmed.current) {
          // Guessing the direction against an unknown list would send an add for an
          // item that is already saved, leaving no way to remove it.
          try {
            const { data, error } = await sdk.cart.getWishlist();
            if (error) throw new Error(error.message);
            // Read under the previous identity: neither the list nor the direction applies now.
            assertSession(generation);
            confirmed.current = data?.products ?? [];
          } catch (cause) {
            const intended = !containsItem(items, productId, variantId);
            throw new WishlistToggleError(cause, intended);
          }
        }

        const adding = !containsItem(confirmed.current, productId, variantId);
        const body = { product_id: productId, variant_id: variantId ?? null };
        // Wrapping the call itself, not just a returned error, so a rejection still
        // carries the direction out to onError.
        try {
          const { data, error } = adding
            ? await sdk.cart.addToWishlist(body)
            : await sdk.cart.removeFromWishlist(body);
          if (error) throw error;

          confirmed.current = data?.products ?? [];
          return { data, adding };
        } catch (cause) {
          // A lost response may still have committed, so the snapshot can no longer
          // pick the next direction; force a fresh read.
          confirmed.current = null;
          throw new WishlistToggleError(cause, adding);
        }
      });
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: ({ data, adding }, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, data);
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
        await whenStorefrontReady();
        assertSession(generation);
        try {
          const { data, error } = await sdk.cart.removeFromWishlist({
            product_id: productId,
            variant_id: variantId ?? null,
          });
          if (error) throw new Error(error.message);
          confirmed.current = data?.products ?? [];
          return data;
        } catch (cause) {
          // Same as the toggle: a lost response may still have removed the item.
          confirmed.current = null;
          throw cause;
        }
      });
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: (data, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, data);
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
