<script lang="ts">
import ProductContent from "$lib/components/ProductContent.svelte";

let { data } = $props();
</script>

<svelte:head>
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
</svelte:head>

<div class="pt-6">
	{#key data.product.id}
		<ProductContent product={data.product} similarItems={data.similarItems} />
	{/key}
</div>
