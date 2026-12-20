import { env } from '$env/dynamic/private';
import { error, fail, isHttpError, type Cookies } from '@sveltejs/kit';
import { buildRequest, errorMessage } from './http';

type Options = NonNullable<Parameters<typeof buildRequest>[2]>;

export async function requestApi(path: string, options: Options = {}) {
	if (!env.BACKEND_BASE_URL) error(500, 'Адрес сервера не настроен.');
	const request = buildRequest(env.BACKEND_BASE_URL, path, options);
	const response = await fetch(request).catch(() => error(502, 'Нет связи с сервером.'));
	if (!response.ok) error(response.status, await errorMessage(response));
	return response;
}

export async function getJson<T>(
	path: string,
	query?: URLSearchParams,
	session?: string
): Promise<T> {
	const response = await requestApi(path, { query, session });
	return response.json().catch(() => error(502, 'Некорректный ответ сервера.'));
}

// Actions refresh their page through SvelteKit. A 204 or a text response needs no JSON parsing.
export async function submitApi(path: string, cookies: Cookies, options: Options) {
	try {
		await requestApi(path, { ...options, session: cookies.get('user_session') });
		return { success: true };
	} catch (cause) {
		if (isHttpError(cause)) return fail(cause.status, { message: cause.body.message });
		throw cause;
	}
}
