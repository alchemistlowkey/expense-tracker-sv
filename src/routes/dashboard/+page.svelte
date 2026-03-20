<script>
	import { onMount } from 'svelte';
	import { getExpenses, createExpense } from '$lib/api.js';
	import { CATEGORY_COLORS, CATEGORY_BG, CATEGORIES } from '$lib/categories.js';
	import { fmt } from '$lib/format.js';
	import ExpenseModal from '$lib/components/ExpenseModal.svelte';

	let expenses  = $state([]);
	let loading   = $state(true);
	let error     = $state('');
	let modalOpen = $state(false);

	// Derived
	let total          = $derived(expenses.reduce((s, e) => s + e.amount, 0));
	let avg            = $derived(expenses.length ? total / expenses.length : 0);
	let thisMonth      = $derived(() => {
		const m = new Date().getMonth(), y = new Date().getFullYear();
		return expenses.filter(e => {
			const d = new Date(e.date);
			return d.getMonth() === m && d.getFullYear() === y;
		}).reduce((s, e) => s + e.amount, 0);
	});
	let largest        = $derived([...expenses].sort((a, b) => b.amount - a.amount)[0] ?? null);
	let byCategory     = $derived(expenses.reduce((acc, e) => { acc[e.category] = (acc[e.category] ?? 0) + e.amount; return acc; }, {}));
	let categoryEntries = $derived(Object.entries(byCategory).sort((a, b) => b[1] - a[1]));
	let recent         = $derived(expenses.slice(0, 5));

	let pieCanvas, barCanvas;
	let pieChart, barChart;

	async function load() {
		try {
			expenses = await getExpenses();
		} catch (e) {
			error = e.message;
		} finally {
			loading = false;
		}
	}

	onMount(load);

	$effect(() => {
		if (loading || !categoryEntries.length) return;
		const labels = categoryEntries.map(([k]) => k);
		const values = categoryEntries.map(([, v]) => v);
		const colors = labels.map(l => CATEGORY_COLORS[l] ?? '#6b7280');

		import('chart.js/auto').then(({ default: Chart }) => {
			if (pieCanvas) {
				pieChart?.destroy();
				pieChart = new Chart(pieCanvas, {
					type: 'doughnut',
					data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 8 }] },
					options: {
						cutout: '70%',
						plugins: {
							legend: { display: false },
							tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.raw)}` } },
						},
					},
				});
			}
			if (barCanvas) {
				barChart?.destroy();
				barChart = new Chart(barCanvas, {
					type: 'bar',
					data: { labels, datasets: [{ data: values, backgroundColor: colors, borderRadius: 8, borderSkipped: false }] },
					options: {
						plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${fmt(c.raw)}` } } },
						scales: {
							x: { grid: { display: false }, ticks: { font: { family: 'DM Mono', size: 10 } } },
							y: { grid: { color: '#eeeaf8' }, ticks: { font: { family: 'DM Mono', size: 10 }, callback: (v) => fmt(v) } },
						},
					},
				});
			}
		});
		return () => { pieChart?.destroy(); barChart?.destroy(); };
	});

	async function handleSave(data) {
		await createExpense(data);
		await load();
	}
</script>

<svelte:head><title>Dashboard — Expense Tracker</title></svelte:head>

<div class="px-4 pt-6 pb-4 max-w-2xl mx-auto fade-up">

	<!-- Top bar -->
	<div class="flex items-center justify-between mb-6">
		<div>
			<p class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">Overview</p>
			<h1 class="text-xl font-bold tracking-tight mt-0.5">Dashboard</h1>
		</div>
		<button
			onclick={() => modalOpen = true}
			class="flex items-center gap-2 bg-[var(--color-accent)] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all duration-200 active:scale-95"
		>
			<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
			</svg>
			Add Expense
		</button>
	</div>

	{#if error}
		<div class="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl px-4 py-3 mb-4 font-mono">{error}</div>
	{/if}

	{#if loading}
		<div class="flex justify-center py-24"><div class="spinner"></div></div>
	{:else}

		<!-- Hero total card -->
		<div class="relative bg-[var(--color-accent)] text-white rounded-2xl p-6 mb-4 overflow-hidden">
			<div class="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10"></div>
			<div class="absolute -bottom-10 -left-4 w-40 h-40 rounded-full bg-white/5"></div>
			<p class="font-mono text-[10px] tracking-widest uppercase text-white/60 mb-1 relative">Total Spent</p>
			<p class="text-4xl font-bold tracking-tight relative">{fmt(total)}</p>
			<p class="font-mono text-xs text-white/50 mt-2 relative">{expenses.length} expenses recorded</p>
		</div>

		<!-- Stat row -->
		<div class="grid grid-cols-3 gap-3 mb-4">
			{#each [
				{ label: 'This Month', value: fmt(thisMonth()) },
				{ label: 'Average',    value: fmt(avg) },
				{ label: 'Largest',    value: largest ? fmt(largest.amount) : '—' },
			] as s}
				<div class="bg-[var(--color-card)] rounded-2xl p-4 border border-[var(--color-line)] card-hover">
					<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)] mb-2">{s.label}</p>
					<p class="text-base font-bold tracking-tight truncate">{s.value}</p>
				</div>
			{/each}
		</div>

		<!-- Charts -->
		{#if categoryEntries.length}
			<div class="grid grid-cols-2 gap-3 mb-4">
				<div class="bg-[var(--color-card)] rounded-2xl p-4 border border-[var(--color-line)]">
					<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)] mb-3">By Category</p>
					<canvas bind:this={pieCanvas} height="170"></canvas>
					<div class="flex flex-wrap gap-x-3 gap-y-1 mt-3">
						{#each categoryEntries as [name]}
							<span class="flex items-center gap-1 text-[10px] text-[var(--color-dim)]">
								<span class="inline-block w-2 h-2 rounded-full shrink-0" style="background:{CATEGORY_COLORS[name] ?? '#6b7280'}"></span>
								{name}
							</span>
						{/each}
					</div>
				</div>
				<div class="bg-[var(--color-card)] rounded-2xl p-4 border border-[var(--color-line)]">
					<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)] mb-3">Breakdown</p>
					<canvas bind:this={barCanvas} height="170"></canvas>
				</div>
			</div>

			<!-- Category breakdown list -->
			<div class="bg-[var(--color-card)] rounded-2xl border border-[var(--color-line)] mb-4 overflow-hidden">
				<div class="px-5 py-3.5 border-b border-[var(--color-line)]">
					<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Category breakdown</p>
				</div>
				<ul class="divide-y divide-[var(--color-line)]">
					{#each categoryEntries as [name, amount]}
						{@const pct = total ? Math.round((amount / total) * 100) : 0}
						<li class="flex items-center gap-3 px-5 py-3">
							<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:{CATEGORY_COLORS[name] ?? '#6b7280'}"></span>
							<span class="text-sm font-medium flex-1">{name}</span>
							<div class="flex items-center gap-3">
								<div class="w-20 h-1.5 bg-[var(--color-line)] rounded-full overflow-hidden hidden sm:block">
									<div class="h-full rounded-full transition-all duration-500" style="width:{pct}%;background:{CATEGORY_COLORS[name] ?? '#6b7280'}"></div>
								</div>
								<span class="font-mono text-[10px] text-[var(--color-muted)] w-8 text-right">{pct}%</span>
								<span class="font-mono text-xs font-bold w-24 text-right">{fmt(amount)}</span>
							</div>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<!-- Recent -->
		<div class="bg-[var(--color-card)] rounded-2xl border border-[var(--color-line)] overflow-hidden">
			<div class="flex items-center justify-between px-5 py-3.5 border-b border-[var(--color-line)]">
				<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Recent</p>
				<a href="/expenses" class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-accent)] hover:underline">All →</a>
			</div>
			{#if recent.length === 0}
				<div class="flex flex-col items-center justify-center py-12 gap-2">
					<svg class="w-10 h-10 text-[var(--color-line)]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
					</svg>
					<p class="text-sm text-[var(--color-muted)] font-mono">No expenses yet</p>
					<button onclick={() => modalOpen = true} class="text-xs text-[var(--color-accent)] font-mono hover:underline">Add your first →</button>
				</div>
			{:else}
				<ul class="divide-y divide-[var(--color-line)]">
					{#each recent as e}
						<li class="flex items-center gap-3 px-5 py-3.5">
							<div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style="background:{CATEGORY_COLORS[e.category] ?? '#6b7280'}20">
								<span class="w-3 h-3 rounded-full" style="background:{CATEGORY_COLORS[e.category] ?? '#6b7280'}"></span>
							</div>
							<div class="flex-1 min-w-0">
								<p class="text-sm font-medium truncate">{e.description || '—'}</p>
								<p class="font-mono text-[10px] text-[var(--color-muted)]">{e.category} · {e.date}</p>
							</div>
							<span class="font-mono text-sm font-bold shrink-0">{fmt(e.amount)}</span>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

	{/if}
</div>

<ExpenseModal
	open={modalOpen}
	onclose={() => modalOpen = false}
	onsave={handleSave}
	initial={null}
/>
