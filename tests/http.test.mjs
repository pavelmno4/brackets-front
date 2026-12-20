import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest, errorMessage } from '../.svelte-kit/unit/api/http.js';

test('category query preserves plus signs and base path', () => {
	const query = new URLSearchParams({ weightCategory: '90+' });
	const req = buildRequest('https://example.org/api/', '/competitions/1/files/grids', { query });
	assert.equal(req.url, 'https://example.org/api/competitions/1/files/grids?weightCategory=90%2B');
	assert.equal(req.headers.has('cookie'), false);
});

test('PATCH uses JSON primitives', async () => {
	const data = { show: false, weight: 52.3, firstPlaceParticipantId: null };
	const req = buildRequest('https://example.org', 'grids', { data, method: 'PATCH' });
	assert.equal(req.method, 'PATCH');
	assert.equal(req.headers.get('content-type'), 'application/json');
	assert.deepEqual(await req.json(), data);
});

test('validation errors use a readable message', async () => {
	const response = Response.json(
		{ status: 422, message: 'No weighed participants in selected categories' },
		{ status: 422 }
	);
	assert.match(await errorMessage(response), /взвешенных/);
});

test('unknown and non-JSON responses use the HTTP status', async () => {
	for (const status of [400, 401, 403, 404, 409, 422, 502]) {
		const message = await errorMessage(new Response('unexpected', { status }));
		assert.match(message, /[а-я]/);
		assert.doesNotMatch(message, /unexpected/);
	}
});
