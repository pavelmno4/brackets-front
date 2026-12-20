import { getJson } from '$lib/api/ApiUtils';
import type { User } from '$lib/types/user/User';
import { isHttpError } from '@sveltejs/kit';

export async function load({ cookies }) {
	const session = cookies.get('user_session');
	if (!session) return { user: undefined };
	try {
		return { user: await getJson<User>('users/me', undefined, session) };
	} catch (cause) {
		if (!isHttpError(cause, 401)) throw cause;
		cookies.delete('user_session', { path: '/' });
		return { user: undefined };
	}
}
