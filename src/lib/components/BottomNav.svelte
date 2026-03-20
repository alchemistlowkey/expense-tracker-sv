<script>
	import { page } from '$app/stores';
	import { auth } from '$lib/stores/auth.js';

	const links = [
		{ href: '/dashboard', label: 'Home',     icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
		{ href: '/expenses',  label: 'Expenses',  icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
		{ href: '/analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
	];
</script>

<nav class="fixed bottom-0 inset-x-0 z-50 bg-[var(--color-nav)] border-t border-[var(--color-line)] flex items-stretch h-[68px] safe-bottom">
	{#each links as { href, label, icon }}
		{@const active = $page.url.pathname === href || $page.url.pathname.startsWith(href + '/')}
		<a
			{href}
			class="flex-1 flex flex-col items-center justify-center gap-1 transition-all duration-150 {active ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)] hover:text-[var(--color-dim)]'}"
		>
			<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" d={icon} />
			</svg>
			<span class="font-mono text-[9px] tracking-widest uppercase">{label}</span>
			{#if active}<div class="nav-dot"></div>{/if}
		</a>
	{/each}

	<!-- Logout -->
	<button
		onclick={() => auth.logout()}
		class="flex-1 flex flex-col items-center justify-center gap-1 text-[var(--color-muted)] hover:text-[var(--color-danger)] transition-all duration-150"
	>
		<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
		</svg>
		<span class="font-mono text-[9px] tracking-widest uppercase">Sign out</span>
	</button>
</nav>
