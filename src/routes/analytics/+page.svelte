<script>
	import { onMount } from 'svelte';
	import { getExpenses } from '$lib/api.js';
	import { CATEGORY_COLORS, CATEGORIES } from '$lib/categories.js';
	import { fmt } from '$lib/format.js';

	let expenses = $state([]);
	let loading  = $state(true);
	let error    = $state('');

	let byCategory = $derived(
		CATEGORIES.map(cat => ({
			name: cat,
			amount: expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0),
			count:  expenses.filter(e => e.category === cat).length,
		})).filter(c => c.count > 0).sort((a, b) => b.amount - a.amount)
	);

	let total = $derived(expenses.reduce((s, e) => s + e.amount, 0));

	// Monthly trend — last 6 months
	let monthlyTrend = $derived.by(() => {
		const months = [];
		for (let i = 5; i >= 0; i--) {
			const d = new Date();
			d.setMonth(d.getMonth() - i);
			const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
			const label = d.toLocaleString('default', { month: 'short' });
			const amount = expenses
				.filter(e => e.date?.startsWith(key))
				.reduce((s, e) => s + e.amount, 0);
			months.push({ key, label, amount });
		}
		return months;
	});

	let trendMax = $derived(Math.max(...monthlyTrend.map(m => m.amount), 1));

	let lineCanvas;
	let lineChart;

	onMount(async () => {
		try { expenses = await getExpenses(); }
		catch (e) { error = e.message; }
		finally { loading = false; }
	});

	$effect(() => {
		if (loading || !monthlyTrend.length) return;
		import('chart.js/auto').then(({ default: Chart }) => {
			if (lineCanvas) {
				lineChart?.destroy();
				lineChart = new Chart(lineCanvas, {
					type: 'line',
					data: {
						labels: monthlyTrend.map(m => m.label),
						datasets: [{
							data: monthlyTrend.map(m => m.amount),
							borderColor: '#6c47ff',
							backgroundColor: 'rgba(108,71,255,0.08)',
							borderWidth: 2.5,
							fill: true,
							tension: 0.4,
							pointBackgroundColor: '#6c47ff',
							pointRadius: 4,
							pointHoverRadius: 6,
						}],
					},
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
		return () => lineChart?.destroy();
	});
</script>

<svelte:head><title>Analytics — Expense Tracker</title></svelte:head>

<div class="px-4 pt-6 pb-4 max-w-2xl mx-auto fade-up">

	<div class="mb-6">
		<p class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">Insights</p>
		<h1 class="text-xl font-bold tracking-tight mt-0.5">Analytics</h1>
	</div>

	{#if error}
		<div class="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl px-4 py-3 mb-4 font-mono">{error}</div>
	{/if}

	{#if loading}
		<div class="flex justify-center py-24"><div class="spinner"></div></div>
	{:else}

		<!-- Monthly trend chart -->
		<div class="bg-white rounded-2xl border border-[var(--color-line)] p-5 mb-4">
			<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)] mb-4">6-month spending trend</p>
			<canvas bind:this={lineCanvas} height="180"></canvas>
		</div>

		<!-- Category breakdown with progress bars -->
		<div class="bg-white rounded-2xl border border-[var(--color-line)] overflow-hidden mb-4">
			<div class="px-5 py-3.5 border-b border-[var(--color-line)]">
				<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Spending by category</p>
			</div>
			{#if byCategory.length === 0}
				<p class="text-sm text-center text-[var(--color-muted)] py-10 font-mono">No data yet.</p>
			{:else}
				<ul class="divide-y divide-[var(--color-line)]">
					{#each byCategory as cat}
						{@const pct = total ? Math.round((cat.amount / total) * 100) : 0}
						<li class="px-5 py-4">
							<div class="flex items-center justify-between mb-2">
								<div class="flex items-center gap-2.5">
									<span class="w-3 h-3 rounded-full shrink-0" style="background:{CATEGORY_COLORS[cat.name] ?? '#6b7280'}"></span>
									<span class="text-sm font-semibold">{cat.name}</span>
									<span class="font-mono text-[10px] text-[var(--color-muted)]">{cat.count} expense{cat.count !== 1 ? 's' : ''}</span>
								</div>
								<div class="text-right">
									<span class="font-mono text-sm font-bold">{fmt(cat.amount)}</span>
									<span class="font-mono text-[10px] text-[var(--color-muted)] ml-2">{pct}%</span>
								</div>
							</div>
							<div class="h-2 bg-[var(--color-line)] rounded-full overflow-hidden">
								<div
									class="h-full rounded-full transition-all duration-700"
									style="width:{pct}%;background:{CATEGORY_COLORS[cat.name] ?? '#6b7280'}"
								></div>
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<!-- Monthly table -->
		<div class="bg-white rounded-2xl border border-[var(--color-line)] overflow-hidden">
			<div class="px-5 py-3.5 border-b border-[var(--color-line)]">
				<p class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Monthly breakdown</p>
			</div>
			<ul class="divide-y divide-[var(--color-line)]">
				{#each [...monthlyTrend].reverse() as m}
					<li class="flex items-center justify-between px-5 py-3.5">
						<span class="text-sm font-medium">{m.label}</span>
						<div class="flex items-center gap-3">
							<div class="w-24 h-1.5 bg-[var(--color-line)] rounded-full overflow-hidden">
								<div class="h-full bg-[var(--color-accent)] rounded-full" style="width:{m.amount ? Math.round((m.amount / trendMax) * 100) : 0}%"></div>
							</div>
							<span class="font-mono text-sm font-bold w-28 text-right">{m.amount ? fmt(m.amount) : '—'}</span>
						</div>
					</li>
				{/each}
			</ul>
		</div>

	{/if}
</div>
