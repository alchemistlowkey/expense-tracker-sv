import { writable } from 'svelte/store';
import { getTokens, clearTokens } from '$lib/api.js';

function createAuthStore() {
	const { subscribe, set } = writable(null);

	return {
		subscribe,
		init() {
			set(getTokens());
		},
		refresh() {
			set(getTokens());
		},
		logout() {
			clearTokens();
			set(null);
			window.location.href = '/login';
		},
	};
}

export const auth = createAuthStore();
