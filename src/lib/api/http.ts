const messages: Record<number, string> = {
	400: 'Проверьте введённые данные.',
	401: 'Войдите в систему ещё раз.',
	403: 'Операция недоступна.',
	404: 'Запись не найдена. Обновите страницу.',
	409: 'Состояние турнира или поединка изменилось. Обновите страницу.',
	422: 'Проверьте данные категории и участников.'
};

const details: Record<string, string> = {
	'No weighed participants in selected categories':
		'В выбранных категориях нет взвешенных участников.',
	'Both opponents must be known': 'Сначала определите обоих соперников.',
	'Cannot swap after a result has been recorded':
		'После записи результата менять участников местами нельзя.',
	'Medalists must be distinct participants of this grid': 'Выберите разных участников этой сетки.'
};

export async function errorMessage(response: Response): Promise<string> {
	const body: unknown = await response.json().catch(() => null);
	if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string') {
		if (Object.hasOwn(details, body.message)) return details[body.message];
		if (body.message.startsWith('Count of participants is '))
			return 'В категории допускается до 32 участников.';
	}
	return messages[response.status] ?? 'Сервер недоступен. Повторите попытку позже.';
}

export function buildRequest(
	base: string,
	path: string,
	options: {
		method?: 'POST' | 'GET' | 'PATCH' | 'DELETE';
		session?: string;
		query?: URLSearchParams;
		data?: Record<string, unknown> | URLSearchParams;
	} = {}
) {
	const url = new URL(base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, ''));
	if (options.query) url.search = options.query.toString();
	const headers = new Headers();
	if (options.session) headers.set('Cookie', `user_session=${options.session}`);
	let body: string | undefined;
	if (options.data instanceof URLSearchParams) {
		headers.set('Content-Type', 'application/x-www-form-urlencoded');
		body = options.data.toString();
	} else if (options.data) {
		headers.set('Content-Type', 'application/json');
		body = JSON.stringify(options.data);
	}
	return new Request(url, { method: options.method ?? 'GET', headers, body });
}
