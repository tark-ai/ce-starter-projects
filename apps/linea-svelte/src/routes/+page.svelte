<script lang="ts">
import EditorialSection from "#lib/components/EditorialSection.svelte";
import FiftyFiftySection from "#lib/components/FiftyFiftySection.svelte";
import LargeHero from "#lib/components/LargeHero.svelte";
import OneThirdTwoThirdsSection from "#lib/components/OneThirdTwoThirdsSection.svelte";
import ProductCarousel from "#lib/components/ProductCarousel.svelte";
import { DEFAULT_DESCRIPTION, FRAMEWORK, SITE_NAME, SITE_URL } from "#lib/seo.js";

let { data } = $props();

const HOME_TITLE = `${SITE_NAME} — Commerce Engine + ${FRAMEWORK} Starter Template`;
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

<div class="pt-6">
	<FiftyFiftySection />
	<ProductCarousel items={data.products} />
	<LargeHero />
	<OneThirdTwoThirdsSection />
	<EditorialSection />
</div>
