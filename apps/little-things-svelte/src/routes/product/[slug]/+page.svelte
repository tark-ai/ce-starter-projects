<script lang="ts">
import ProductContent from "#lib/components/product/ProductContent.svelte";
import { SITE_NAME, SITE_URL } from "#lib/seo.js";

let { data } = $props();

const product = $derived(data.product);
// Only used when a transient catalog failure left no product (the load keeps a 200 for it).
const fallbackTitle = `Product unavailable | ${SITE_NAME}`;
</script>

<svelte:head>
	{#if data.seoHead}
		<title>{data.seoHead.title}</title>
		{#each data.seoHead.meta as tag, index (index)}
			{#if tag.property}
				<meta property={tag.property} content={tag.content} />
			{:else}
				<meta name={tag.name} content={tag.content} />
			{/if}
		{/each}
		{#each data.seoHead.links as link, index (index)}
			<link rel={link.rel} href={link.href} type={link.type} />
		{/each}
		<!-- Serialized by @commercengine/seo, which escapes `<`, `>` and `&` for an inline script. -->
		{#each data.seoHead.scripts as script, index (index)}
			{@html `<script type="${script.type}">${script.content}</script>`}
		{/each}
	{:else}
		<title>{fallbackTitle}</title>
		<!-- A transient catalog failure baked a placeholder: keep it out of the index. -->
		<meta name="robots" content="noindex, nofollow" />
		<meta name="description" content="This product couldn't be loaded right now." />
		<link rel="canonical" href={SITE_URL} />
		<meta property="og:title" content={fallbackTitle} />
		<meta property="og:description" content="This product couldn't be loaded right now." />
		<meta property="og:url" content={SITE_URL} />
		<meta property="og:type" content="product" />
	{/if}
</svelte:head>

{#if product}
	{#key product.id}
		<ProductContent {product} similarItems={data.similarItems} />
	{/key}
{:else}
	<div class="mx-auto max-w-[1400px] px-6 py-24 text-center lg:px-20">
		<p class="text-sm font-light text-muted-foreground">
			This product couldn't be loaded right now. Please try again in a moment.
		</p>
	</div>
{/if}
