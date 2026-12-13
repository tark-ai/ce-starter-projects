<script lang="ts">
import ProductContent from "#lib/components/ProductContent.svelte";
import { SITE_NAME } from "#lib/seo.js";

let { data } = $props();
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
		<title>Product unavailable | {SITE_NAME}</title>
		<!-- A transient catalog failure baked a placeholder: keep it out of the index. -->
		<meta name="robots" content="noindex, nofollow" />
	{/if}
</svelte:head>

<div class="pt-6">
	{#if data.product}
		{#key data.product.id}
			<ProductContent product={data.product} similarItems={data.similarItems} />
		{/key}
	{:else}
		<p class="mx-auto max-w-[1400px] px-6 py-24 text-center text-sm text-muted-foreground lg:px-20">
			This piece couldn't be loaded right now. Please try again in a moment.
		</p>
	{/if}
</div>
