"use client";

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

function getSessionSdk() {
  return storefront.clientStorefront();
}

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
  // Bumped on every session change. A mutation that started under an earlier session answers for
  // an identity no longer on screen: its list is not applied and its failure is not reported;
  // the current list is read again instead.
  const sessionGeneration = useRef(0);
  const isStale = (generation: number | undefined) => {
    if (generation === sessionGeneration.current) return false;
    void queryClient.invalidateQueries({ queryKey: WISHLIST_KEY, exact: true });
    return true;
  };
  const addListeners = useRef(new Set<OnAddListener>());
  const hasShownQueryError = useRef(false);

  const { data, error, isLoading } = useQuery({
    queryKey: WISHLIST_KEY,
    queryFn: async () => {
      const sdk = getSessionSdk();
      const { data, error } = await sdk.cart.getWishlist();
      if (error) throw new Error(error.message);
      return data ?? { products: [] as WishlistItem[] };
    },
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

  // A different shopper (sign-in, sign-out, or a session the SDK cleared after a rejected
  // refresh) must not see the previous one's list: drop it and read again.
  useEffect(
    () =>
      onSessionChange(() => {
        sessionGeneration.current += 1;
        void queryClient.resetQueries({ queryKey: WISHLIST_KEY, exact: true });
      }),
    [queryClient]
  );

  const addMutation = useMutation({
    mutationFn: async ({
      productId,
      variantId,
    }: {
      productId: string;
      variantId?: string | null;
    }) => {
      const sdk = getSessionSdk();
      const { data, error } = await sdk.cart.addToWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      return data;
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: (data, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, data);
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
    mutationFn: async ({
      productId,
      variantId,
    }: {
      productId: string;
      variantId?: string | null;
    }) => {
      const sdk = getSessionSdk();
      const { data, error } = await sdk.cart.removeFromWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      return data;
    },
    onMutate: () => sessionGeneration.current,
    onSuccess: (data, _variables, generation) => {
      if (isStale(generation)) return;
      queryClient.setQueryData(WISHLIST_KEY, data);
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
