<script lang="ts">
import CategoryContent from "$lib/components/CategoryContent.svelte";

let { data } = $props();

const head = $derived(data.seoHead ?? data.listingHead);
</script>

<svelte:head>
	{#if head}
		<title>{head.title}</title>
		{#each head.meta as tag, index (index)}
			{#if tag.property}
				<meta property={tag.property} content={tag.content} />
			{:else}
				<meta name={tag.name} content={tag.content} />
			{/if}
		{/each}
		{#each head.links as link, index (index)}
			<link rel={link.rel} href={link.href} type={link.type} />
		{/each}
		<!-- Serialized by @commercengine/seo, which escapes `<`, `>` and `&` for an inline script. -->
		{#each head.scripts as script, index (index)}
			{@html `<script type="${script.type}">${script.content}</script>`}
		{/each}
	{/if}
</svelte:head>

<div class="pt-6">
	{#key data.categorySlug ?? data.category}
		<CategoryContent
			category={data.displayName}
			categorySlug={data.categorySlug}
			initialSkus={data.skus}
			initialPagination={data.pagination}
		/>
	{/key}
</div>
