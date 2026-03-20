<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { auth } from '$lib/stores/auth.js';

	onMount(() => auth.init());
</script>

<slot />
