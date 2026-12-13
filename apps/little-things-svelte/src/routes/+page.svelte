<script lang="ts">
import { ARTICLES } from "#lib/blog-data.js";
import BrowseCategories from "#lib/components/home/BrowseCategories.svelte";
import FeaturedProducts from "#lib/components/home/FeaturedProducts.svelte";
import Hero from "#lib/components/home/Hero.svelte";
import LatestArticles from "#lib/components/home/LatestArticles.svelte";
import { DEFAULT_DESCRIPTION, FRAMEWORK, SITE_NAME, SITE_URL } from "#lib/seo.js";

let { data } = $props();

const HOME_TITLE = `${SITE_NAME} — Commerce Engine + ${FRAMEWORK} Starter Template`;

// Real product image URLs for the editorial tiles (2 featured + 3 category tiles).
const imageUrls = $derived.by(() => {
  const urls = data.products
    .map((sku) => sku.images?.[0]?.url_standard ?? sku.images?.[0]?.url_thumbnail ?? undefined)
    .filter((url): url is string => Boolean(url));
  const at = (i: number) => (urls.length ? urls[i % urls.length] : undefined);
  return [at(8), at(9), at(5), at(6), at(7)].filter((url): url is string => Boolean(url));
});
</script>

<svelte:head>
	<title>{HOME_TITLE}</title>
	<meta name="description" content={DEFAULT_DESCRIPTION} />
	<link rel="canonical" href={SITE_URL} />
	<meta property="og:title" content={HOME_TITLE} />
	<meta property="og:description" content={DEFAULT_DESCRIPTION} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={SITE_URL} />
	{#each data.jsonLd as content, index (index)}
		{@html `<script type="application/ld+json">${content}</script>`}
	{/each}
</svelte:head>

<Hero />
<FeaturedProducts items={data.products} />
<BrowseCategories {imageUrls} />
<LatestArticles articles={ARTICLES} />
