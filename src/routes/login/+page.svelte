<script>
	import { goto } from '$app/navigation';
	import { login } from '$lib/api.js';
	import { auth } from '$lib/stores/auth.js';

	let userName = $state('');
	let password = $state('');
	let error    = $state('');
	let loading  = $state(false);

	async function handleSubmit(e) {
		e.preventDefault();
		error = '';
		loading = true;
		try {
			await login(userName, password);
			auth.refresh();
			goto('/dashboard');
		} catch (err) {
			error = err.message || 'Invalid credentials';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head><title>Sign In — Expense Tracker</title></svelte:head>

<div class="min-h-screen flex">
	<!-- Left decorative panel -->
	<div class="hidden lg:flex w-1/2 bg-[var(--color-ink)] flex-col justify-between p-12">
		<span class="font-bold text-white text-sm tracking-widest uppercase">Expense Tracker</span>

		<div>
			<h1 class="text-5xl font-bold text-white leading-tight mb-4">
				Know where<br />your money<br />
				<em class="text-white/20 not-italic font-normal" style="font-family: Georgia, serif;">goes.</em>
			</h1>
			<p class="font-mono text-sm text-white/40 font-light leading-relaxed max-w-sm">
				Track expenses by category, spot patterns, and take back control of your finances.
			</p>
		</div>

		<p class="font-mono text-[10px] text-white/20 tracking-widest uppercase">© 2026 Lucky Samuel</p>
	</div>

	<!-- Right: form -->
	<div class="flex-1 flex items-center justify-center px-6 py-12">
		<div class="w-full max-w-sm fade-in">
			<h2 class="text-2xl font-bold tracking-tight mb-1">Welcome back</h2>
			<p class="text-sm text-[var(--color-dim)] mb-8">Sign in to your account</p>

			<form onsubmit={handleSubmit} class="flex flex-col gap-4">
				<div class="flex flex-col gap-1.5">
					<label class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">Username</label>
					<input
						type="text"
						required
						bind:value={userName}
						placeholder="your_username"
						class="border border-[var(--color-line)] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[var(--color-accent)] transition-colors"
					/>
				</div>

				<div class="flex flex-col gap-1.5">
					<label class="font-mono text-[10px] tracking-widest uppercase text-[var(--color-muted)]">Password</label>
					<input
						type="password"
						required
						bind:value={password}
						placeholder="••••••••••"
						class="border border-[var(--color-line)] bg-white rounded-xl px-4 py-3 text-sm outline-none focus:border-[var(--color-accent)] transition-colors"
					/>
				</div>

				{#if error}
					<p class="text-[var(--color-danger)] text-xs font-mono bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
				{/if}

				<button
					type="submit"
					disabled={loading}
					class="w-full bg-[var(--color-ink)] text-white text-sm font-medium py-3.5 rounded-xl hover:bg-[var(--color-accent)] transition-colors duration-300 disabled:opacity-60 mt-1"
				>
					{loading ? 'Signing in…' : 'Sign in →'}
				</button>
			</form>

			<p class="text-center text-sm text-[var(--color-muted)] mt-6">
				Don't have an account?
				<a href="/register" class="text-[var(--color-accent)] font-medium hover:underline">Create one</a>
			</p>
		</div>
	</div>
</div>
