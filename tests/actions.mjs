// Run with npm run test:actions after building the Node adapter.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';

async function listen(t, handler) {
	const server = createServer(handler).listen(0, '127.0.0.1');
	await once(server, 'listening');
	t.after(() => server.close());
	return 'http://127.0.0.1:' + server.address().port;
}

test('built SvelteKit actions preserve Ktor statuses and handle empty responses', async (t) => {
	const id = 'eff81db2-e3f5-47eb-bdd8-827ed5dfb322';
	const requests = [];
	process.env.BACKEND_BASE_URL = await listen(t, async (req, res) => {
		let body = '';
		for await (const chunk of req) body += chunk;
		requests.push({ method: req.method, url: req.url, body });
		const code =
			req.method === 'DELETE'
				? 204
				: req.url.endsWith('/complete')
					? 409
					: req.url.endsWith('/grids/single')
						? 422
						: 201;
		res.writeHead(code, { 'Content-Type': 'application/json' });
		res.end(code === 204 ? undefined : JSON.stringify({ status: code, message: 'Test' }));
	});
	process.env.PROTOCOL_HEADER = 'x-forwarded-proto';
	const { handler } = await import('../build/handler.js');
	const origin = await listen(t, handler);
	async function action(path, fields = {}) {
		const response = await fetch(origin + '/competition/' + id + path, {
			method: 'POST',
			headers: {
				origin,
				'x-forwarded-proto': 'http',
				accept: 'application/json',
				'x-sveltekit-action': 'true'
			},
			body: new URLSearchParams(fields)
		});
		return response.json();
	}
	const category = '/participants/MALE/2012-2011/52';
	assert.equal((await action('/registration', { firstName: 'Test' })).type, 'success');
	assert.equal(
		(await action(category + '?/deleteParticipant', { 'id-for-delete': id })).type,
		'success'
	);
	assert.equal(requests.at(-1).method, 'DELETE');
	assert.equal((await action('?/completeCompetition')).status, 409);
	assert.equal((await action(category + '/grid?/generateGrid')).status, 422);
	assert.deepEqual(JSON.parse(requests.at(-1).body), {
		gender: 'MALE',
		ageCategory: '2012-2011',
		weightCategory: '52'
	});
	assert.equal(
		(await action('/participants?/changeVisibility', { show: 'false' })).type,
		'success'
	);
	assert.equal(JSON.parse(requests.at(-1).body).show, false);
});
