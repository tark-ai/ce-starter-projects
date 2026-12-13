import type { CheckoutConfig } from "@commercengine/checkout";

type CheckoutModule = typeof import("@commercengine/checkout");
type Tokens = { accessToken: string; refreshToken?: string };

/**
 * Hosted Checkout, imported on demand in the browser, so neither the SSR render nor the entry
 * bundle carries it. Every action is a no-op until `mount()` has created the iframe.
 */
class CheckoutStore {
  cartCount = $state(0);

  #module: CheckoutModule | null = null;
  #mounting: Promise<void> | null = null;
  #generation = 0;
  #unsubscribe: (() => void) | null = null;
  #queuedTokens: Tokens | null = null;

  /**
   * Create the checkout iframe. Idempotent while mounted; `destroy()` undoes it, so a remount
   * (HMR) never leaves two iframes. `resolveConfig` runs once the module has loaded, so the
   * tokens it reads from storage are current.
   */
  mount(resolveConfig: () => Promise<CheckoutConfig>): Promise<void> {
    if (!this.#mounting) {
      const generation = this.#generation;
      this.#mounting = this.#start(generation, resolveConfig).catch((error) => {
        // Let a later mount retry, unless destroy() has already moved on.
        if (generation === this.#generation) this.#mounting = null;
        throw error;
      });
    }
    return this.#mounting;
  }

  async #start(generation: number, resolveConfig: () => Promise<CheckoutConfig>) {
    const module = await import("@commercengine/checkout");
    // Anything the SDK stored before this point is in storage, where resolveConfig reads it.
    this.#queuedTokens = null;
    const config = await resolveConfig();
    if (generation !== this.#generation) return;

    module.initCheckout(config);
    this.#module = module;

    // A token change that landed while the config was being read had no iframe to reach.
    const queued = this.#queuedTokens as Tokens | null;
    this.#queuedTokens = null;
    if (queued) module.getCheckout().updateTokens(queued.accessToken, queued.refreshToken);

    this.cartCount = module.getCheckout().cartCount;
    this.#unsubscribe = module.subscribeToCheckout(
      (state) => state.cartCount,
      (count) => {
        this.cartCount = count;
      }
    );
  }

  /** SDK → checkout token sync. Safe before the iframe is ready: checkout buffers it. */
  updateTokens(accessToken: string, refreshToken?: string) {
    if (this.#module) this.#module.getCheckout().updateTokens(accessToken, refreshToken);
    else this.#queuedTokens = { accessToken, refreshToken };
  }

  openCart() {
    this.#module?.getCheckout().openCart();
  }

  addToCart(productId: string, variantId: string | null, quantity: number) {
    this.#module?.getCheckout().addToCart(productId, variantId, quantity);
  }

  destroy() {
    this.#generation += 1;
    this.#mounting = null;
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.#module?.destroyCheckout();
    this.#module = null;
    this.cartCount = 0;
  }
}

export const checkout = new CheckoutStore();
