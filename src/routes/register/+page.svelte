<script>
	import { goto } from '$app/navigation';
	import { register } from '$lib/api.js';

	let form = $state({
		firstName: '', lastName: '', userName: '',
		email: '', password: '', phoneNumber: '',
	});
	let error   = $state('');
	let loading = $state(false);

	const set = (k) => (e) => (form[k] = e.target.value);

	async function handleSubmit(e) {
		e.preventDefault();
		error = '';
		loading = true;
		try {
			await register(form);
			goto('/login');
		} catch (err) {
			error = err.message || 'Registration failed';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head><title>Register — Expense Tracker</title></svelte:head>

<div class="min-h-screen flex items-center justify-center px-6 py-12">
	<div class="w-full max-w-md fade-in">

		<div class="mb-8">
			<a href="/login" class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors">
				← Back to login
			</a>
		</div>

		<h2 class="text-2xl font-bold tracking-tight mb-1">Create account</h2>
		<p class="text-sm text-[var(--color-dim)] mb-8">Start tracking your expenses today</p>

		<form onsubmit={handleSubmit} class="flex flex-col gap-4">

			<div class="grid grid-cols-2 gap-3">
				{#each [['First name', 'firstName', 'Lucky'], ['Last name', 'lastName', 'Samuel']] as [label, key, placeholder]}
					<div class="flex flex-col gap-1.5">
						<label class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">{label}</label>
						<input
							type="text"
							value={form[key]}
							oninput={set(key)}
							{placeholder}
							class="border border-[var(--color-line)] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[var(--color-accent)] transition-colors"
						/>
					</div>
				{/each}
			</div>

			{#each [
				['Username *', 'userName', 'text', 'lucky_samuel'],
				['Email', 'email', 'email', 'you@email.com'],
				['Password * (min 10 chars)', 'password', 'password', '••••••••••'],
				['Phone', 'phoneNumber', 'tel', '+234 000 000 0000'],
			] as [label, key, type, placeholder]}
				<div class="flex flex-col gap-1.5">
					<label class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">{label}</label>
					<input
						{type}
						value={form[key]}
						oninput={set(key)}
						{placeholder}
						class="border border-[var(--color-line)] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[var(--color-accent)] transition-colors"
					/>
				</div>
			{/each}

			{#if error}
				<p class="text-[var(--color-danger)] text-xs font-mono bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
			{/if}

			<button
				type="submit"
				disabled={loading}
				class="w-full bg-[var(--color-ink)] text-white text-sm font-medium py-3.5 rounded-xl hover:bg-[var(--color-accent)] transition-colors duration-300 disabled:opacity-60 mt-1"
			>
				{loading ? 'Creating account…' : 'Create account →'}
			</button>
		</form>

		<p class="text-center text-sm text-[var(--color-muted)] mt-6">
			Already have an account?
			<a href="/login" class="text-[var(--color-accent)] font-medium hover:underline">Sign in</a>
		</p>
	</div>
</div>
