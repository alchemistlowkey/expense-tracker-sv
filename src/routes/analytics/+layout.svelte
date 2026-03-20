<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { auth } from '$lib/stores/auth.js';
	import BottomNav from '$lib/components/BottomNav.svelte';

	let ready = $state(false);

	onMount(() => {
		auth.init();
		const unsub = auth.subscribe((tokens) => {
			if (!tokens && ready) goto('/login');
		});
		ready = true;
		return unsub;
	});
</script>

{#if !ready}
	<div class="min-h-screen flex items-center justify-center">
		<div class="spinner"></div>
	</div>
{:else}
	<main class="min-h-screen bg-[var(--color-bg)]">
		<slot />
	</main>
	<BottomNav />
{/if}
