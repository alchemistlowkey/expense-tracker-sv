<script>
	import { onMount } from 'svelte';
	import { getExpenses, createExpense, updateExpense, deleteExpense } from '$lib/api.js';
	import { CATEGORIES, CATEGORY_BG, CATEGORY_COLORS } from '$lib/categories.js';
	import { fmt } from '$lib/format.js';
	import ExpenseModal from '$lib/components/ExpenseModal.svelte';

	let expenses   = $state([]);
	let loading    = $state(true);
	let error      = $state('');
	let deletingId = $state(null);
	let search     = $state('');
	let filterCat  = $state('All');
	let sortBy     = $state('date-desc');
	let modalOpen  = $state(false);
	let editing    = $state(null);
	let showFilters = $state(false);

	let filtered = $derived.by(() => {
		let list = [...expenses];
		if (filterCat !== 'All') list = list.filter(e => e.category === filterCat);
		if (search.trim()) {
			const q = search.toLowerCase();
			list = list.filter(e =>
				e.description?.toLowerCase().includes(q) ||
				e.category?.toLowerCase().includes(q)
			);
		}
		if (sortBy === 'amount-desc') list.sort((a, b) => b.amount - a.amount);
		else if (sortBy === 'amount-asc') list.sort((a, b) => a.amount - b.amount);
		return list;
	});

	let total = $derived(filtered.reduce((s, e) => s + e.amount, 0));

	async function load() {
		loading = true;
		try { expenses = await getExpenses(); }
		catch (e) { error = e.message; }
		finally { loading = false; }
	}

	onMount(load);

	async function handleSave(data) {
		if (editing) await updateExpense(editing.id, data);
		else await createExpense(data);
		editing = null;
		await load();
	}

	async function handleDelete(id) {
		if (!confirm('Delete this expense?')) return;
		deletingId = id;
		try {
			await deleteExpense(id);
			expenses = expenses.filter(e => e.id !== id);
		} catch (e) { error = e.message; }
		finally { deletingId = null; }
	}

	function openEdit(e) { editing = e; modalOpen = true; }
	function openNew()   { editing = null; modalOpen = true; }
</script>

<svelte:head><title>Expenses — Expense Tracker</title></svelte:head>

<div class="px-4 pt-6 pb-4 max-w-2xl mx-auto fade-up">

	<!-- Top bar -->
	<div class="flex items-center justify-between mb-5">
		<div>
			<p class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">{filtered.length} of {expenses.length} · {fmt(total)}</p>
			<h1 class="text-xl font-bold tracking-tight mt-0.5">Expenses</h1>
		</div>
		<div class="flex items-center gap-2">
			<button
				onclick={() => showFilters = !showFilters}
				class="p-2.5 rounded-xl border border-[var(--color-line)] bg-white text-[var(--color-dim)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all {showFilters ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : ''}"
				aria-label="Toggle filters"
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
				</svg>
			</button>
			<button
				onclick={openNew}
				class="flex items-center gap-1.5 bg-[var(--color-accent)] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-violet-200 hover:bg-violet-700 transition-all active:scale-95"
			>
				<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
				</svg>
				New
			</button>
		</div>
	</div>

	{#if error}
		<div class="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl px-4 py-3 mb-4 font-mono">{error}</div>
	{/if}

	<!-- Filters panel -->
	{#if showFilters}
		<div class="bg-white rounded-2xl border border-[var(--color-line)] p-4 mb-4 flex flex-col gap-3 fade-up">
			<input
				type="text"
				bind:value={search}
				placeholder="Search by description or category…"
				class="border border-[var(--color-line)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--color-accent)] transition-colors bg-[var(--color-bg)] w-full"
			/>
			<div class="grid grid-cols-2 gap-3">
				<div class="flex flex-col gap-1">
					<label class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Category</label>
					<select bind:value={filterCat} class="border border-[var(--color-line)] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[var(--color-accent)] transition-colors bg-[var(--color-bg)]">
						<option value="All">All categories</option>
						{#each CATEGORIES as c}<option value={c}>{c}</option>{/each}
					</select>
				</div>
				<div class="flex flex-col gap-1">
					<label class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Sort by</label>
					<select bind:value={sortBy} class="border border-[var(--color-line)] rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[var(--color-accent)] transition-colors bg-[var(--color-bg)]">
						<option value="date-desc">Newest first</option>
						<option value="amount-desc">Highest amount</option>
						<option value="amount-asc">Lowest amount</option>
					</select>
				</div>
			</div>
		</div>
	{/if}

	<!-- Category pills quick-filter -->
	<div class="flex gap-2 overflow-x-auto pb-1 mb-4 no-scrollbar">
		<button
			onclick={() => filterCat = 'All'}
			class="shrink-0 font-mono text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full border transition-all {filterCat === 'All' ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)]' : 'bg-white text-[var(--color-dim)] border-[var(--color-line)] hover:border-[var(--color-accent)]'}"
		>All</button>
		{#each CATEGORIES as c}
			<button
				onclick={() => filterCat = filterCat === c ? 'All' : c}
				class="shrink-0 font-mono text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full border transition-all {filterCat === c ? 'text-white border-transparent' : 'bg-white text-[var(--color-dim)] border-[var(--color-line)] hover:border-[var(--color-accent)]'}"
				style={filterCat === c ? `background:${CATEGORY_COLORS[c]};border-color:${CATEGORY_COLORS[c]}` : ''}
			>{c}</button>
		{/each}
	</div>

	{#if loading}
		<div class="flex justify-center py-20"><div class="spinner"></div></div>
	{:else if filtered.length === 0}
		<div class="flex flex-col items-center justify-center py-20 gap-3">
			<svg class="w-12 h-12 text-[var(--color-line)]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
			</svg>
			<p class="text-sm text-[var(--color-muted)] font-mono">No expenses found</p>
			<button onclick={openNew} class="text-xs text-[var(--color-accent)] font-mono hover:underline">Add one →</button>
		</div>
	{:else}
		<ul class="flex flex-col gap-2">
			{#each filtered as e}
				<li class="bg-white rounded-2xl border border-[var(--color-line)] px-4 py-3.5 flex items-center gap-3 card-hover group">
					<!-- Category colour dot -->
					<div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:{CATEGORY_COLORS[e.category] ?? '#6b7280'}18">
						<span class="w-3.5 h-3.5 rounded-full" style="background:{CATEGORY_COLORS[e.category] ?? '#6b7280'}"></span>
					</div>

					<!-- Info -->
					<div class="flex-1 min-w-0">
						<p class="text-sm font-semibold truncate">{e.description || '—'}</p>
						<p class="font-mono text-[10px] text-[var(--color-muted)] mt-0.5">{e.category} · {e.date}</p>
					</div>

					<!-- Amount + actions -->
					<div class="flex items-center gap-3 shrink-0">
						<span class="font-mono text-sm font-bold">{fmt(e.amount)}</span>
						<div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
							<button
								onclick={() => openEdit(e)}
								class="p-1.5 rounded-lg text-[var(--color-accent)] hover:bg-[var(--color-accent-2)] transition-colors"
								aria-label="Edit"
							>
								<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
								</svg>
							</button>
							<button
								onclick={() => handleDelete(e.id)}
								disabled={deletingId === e.id}
								class="p-1.5 rounded-lg text-[var(--color-danger)] hover:bg-red-50 transition-colors disabled:opacity-40"
								aria-label="Delete"
							>
								{#if deletingId === e.id}
									<div class="w-3.5 h-3.5 border border-red-300 border-t-red-600 rounded-full animate-spin"></div>
								{:else}
									<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
									</svg>
								{/if}
							</button>
						</div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<ExpenseModal
	open={modalOpen}
	onclose={() => { modalOpen = false; editing = null; }}
	onsave={handleSave}
	initial={editing}
/>
