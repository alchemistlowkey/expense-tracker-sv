<script>
	import { CATEGORIES } from '$lib/categories.js';

	let { open = false, onclose, onsave, initial = null } = $props();

	let amount      = $state('');
	let description = $state('');
	let category    = $state('Others');
	let loading     = $state(false);
	let error       = $state('');

	$effect(() => {
		if (open) {
			amount      = initial?.amount ?? '';
			description = initial?.description ?? '';
			category    = initial?.category ?? 'Others';
			error       = '';
		}
	});

	async function handleSubmit(e) {
		e.preventDefault();
		loading = true;
		error = '';
		try {
			// Send ISO timestamp so the C# AutoMapper DateTime parse always succeeds
			const now = new Date().toISOString();
			await onsave({
				amount:      parseFloat(amount),
				description,
				category,
				// These match ExpenseCreationDto / ExpenseManipulationDto string fields
				// But MappingProfile now ignores them — sent for completeness
				createdAt:   now,
				updatedAt:   now,
			});
			onclose();
		} catch (err) {
			error = err.message;
		} finally {
			loading = false;
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm px-0 sm:px-4"
		role="dialog"
		aria-modal="true"
	>
		<!-- Sheet on mobile, centered card on desktop -->
		<div class="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl fade-up">

			<!-- Drag handle (mobile) -->
			<div class="flex justify-center pt-3 pb-1 sm:hidden">
				<div class="w-10 h-1 bg-[var(--color-line)] rounded-full"></div>
			</div>

			<!-- Header -->
			<div class="flex items-center justify-between px-5 py-4 border-b border-[var(--color-line)]">
				<h2 class="font-bold text-base tracking-tight">{initial ? 'Edit Expense' : 'New Expense'}</h2>
				<button
					onclick={onclose}
					class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[var(--color-bg)] text-[var(--color-muted)] transition-colors text-xl leading-none"
				>×</button>
			</div>

			<form onsubmit={handleSubmit} class="px-5 py-5 flex flex-col gap-4">

				<!-- Amount — big prominent input -->
				<div class="flex flex-col gap-1.5">
					<label class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Amount (₦)</label>
					<div class="relative">
						<span class="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)] font-bold text-lg">₦</span>
						<input
							type="number"
							step="0.01"
							min="0"
							required
							bind:value={amount}
							placeholder="0.00"
							class="w-full border border-[var(--color-line)] rounded-xl pl-9 pr-4 py-3.5 text-xl font-bold outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-violet-100 transition-all bg-[var(--color-bg)]"
						/>
					</div>
				</div>

				<!-- Category chips -->
				<div class="flex flex-col gap-2">
					<label class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Category</label>
					<div class="flex flex-wrap gap-2">
						{#each CATEGORIES as c}
							<button
								type="button"
								onclick={() => category = c}
								class="font-mono text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-full border transition-all {category === c ? 'text-white border-transparent' : 'bg-white text-[var(--color-dim)] border-[var(--color-line)] hover:border-[var(--color-accent)]'}"
								style={category === c ? 'background:var(--color-accent);border-color:var(--color-accent)' : ''}
							>{c}</button>
						{/each}
					</div>
				</div>

				<!-- Description -->
				<div class="flex flex-col gap-1.5">
					<label class="font-mono text-[9px] tracking-widest uppercase text-[var(--color-muted)]">Description (optional)</label>
					<input
						type="text"
						bind:value={description}
						placeholder="What was this for?"
						class="border border-[var(--color-line)] rounded-xl px-4 py-3 text-sm outline-none focus:border-[var(--color-accent)] focus:ring-2 focus:ring-violet-100 transition-all bg-[var(--color-bg)]"
					/>
				</div>

				{#if error}
					<p class="text-[var(--color-danger)] text-xs font-mono bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</p>
				{/if}

				<div class="flex gap-3 pt-1">
					<button
						type="button"
						onclick={onclose}
						class="flex-1 border border-[var(--color-line)] text-[var(--color-dim)] text-sm font-medium py-3.5 rounded-xl hover:border-[var(--color-ink)] transition-colors"
					>Cancel</button>
					<button
						type="submit"
						disabled={loading}
						class="flex-1 bg-[var(--color-accent)] text-white text-sm font-semibold py-3.5 rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-60 shadow-lg shadow-violet-200"
					>
						{loading ? 'Saving…' : initial ? 'Update' : 'Add Expense'}
					</button>
				</div>

			</form>
		</div>
	</div>
{/if}
