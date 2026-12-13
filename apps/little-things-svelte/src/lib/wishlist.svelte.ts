import type { WishlistItem } from "@commercengine/storefront";
import { getSdk, onSessionChange } from "./storefront";

type OnAddListener = () => void;

class WishlistStore {
  items = $state<WishlistItem[]>([]);
  count = $derived(this.items.length);
  isLoading = $state(true);

  #addListeners = new Set<OnAddListener>();
  #initialized = false;
  // Bumped whenever the session changes hands, so a response for the previous identity
  // can never land in the new identity's list.
  #generation = 0;
  // Monotonic id assigned to each mutating operation when it STARTS.
  #opSeq = 0;
  // Seq of the newest operation whose SUCCESSFUL result has been applied. Only a
  // successful response with a seq >= this may commit, so a later request that
  // FAILS can't discard an earlier successful add/remove. Failures never advance
  // this marker.
  #appliedSeq = 0;

  async load() {
    if (this.#initialized) return;
    const generation = this.#generation;
    this.isLoading = true;
    try {
      const { data, error } = await getSdk().cart.getWishlist();
      if (error) throw new Error(error.message);
      if (generation !== this.#generation) return;
      this.items = data?.products ?? [];
      // Only mark initialized on success so a transient failure doesn't
      // permanently block retries.
      this.#initialized = true;
    } catch (e) {
      // biome-ignore lint/suspicious/noConsole: surface wishlist API errors for debugging
      console.error("Failed to load wishlist:", e);
    } finally {
      if (generation === this.#generation) this.isLoading = false;
    }
  }

  /** Drop the list and read it again for whoever the session now belongs to. */
  reset() {
    this.#generation += 1;
    this.items = [];
    this.#initialized = false;
    void this.load();
  }

  isInWishlist(productId: string, variantId?: string | null): boolean {
    return this.items.some((item) => {
      if (item.product_id !== productId) return false;
      if (!variantId) return true;
      return item.variant_id === variantId;
    });
  }

  async toggleWishlist(productId: string, variantId?: string | null) {
    if (this.isInWishlist(productId, variantId)) {
      await this.removeFromWishlist(productId, variantId);
    } else {
      await this.addToWishlist(productId, variantId);
    }
  }

  async addToWishlist(productId: string, variantId?: string | null) {
    const generation = this.#generation;
    const seq = ++this.#opSeq;
    try {
      const { data, error } = await getSdk().cart.addToWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      // Only commit if no newer operation has already applied a successful
      // result; a later request that errors must not invalidate this one.
      if (generation !== this.#generation || seq < this.#appliedSeq) return;
      this.#appliedSeq = seq;
      this.items = data?.products ?? this.items;
      for (const fn of this.#addListeners) fn();
    } catch (e) {
      // biome-ignore lint/suspicious/noConsole: surface wishlist API errors for debugging
      console.error("Failed to add to wishlist:", e);
    }
  }

  async removeFromWishlist(productId: string, variantId?: string | null) {
    const generation = this.#generation;
    const seq = ++this.#opSeq;
    try {
      const { data, error } = await getSdk().cart.removeFromWishlist({
        product_id: productId,
        variant_id: variantId ?? null,
      });
      if (error) throw new Error(error.message);
      // Only commit if no newer operation has already applied a successful
      // result; a later request that errors must not invalidate this one.
      if (generation !== this.#generation || seq < this.#appliedSeq) return;
      this.#appliedSeq = seq;
      this.items = data?.products ?? this.items;
    } catch (e) {
      // biome-ignore lint/suspicious/noConsole: surface wishlist API errors for debugging
      console.error("Failed to remove from wishlist:", e);
    }
  }

  onAdd(listener: OnAddListener): () => void {
    this.#addListeners.add(listener);
    return () => this.#addListeners.delete(listener);
  }
}

export const wishlist = new WishlistStore();

// Sign-in, sign-out, or a session the SDK ended after a rejected refresh.
onSessionChange(() => wishlist.reset());
