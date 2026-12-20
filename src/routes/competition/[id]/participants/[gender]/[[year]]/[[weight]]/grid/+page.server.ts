import { medalIds } from '$lib/util/gridRules';
import { getJson, submitApi } from '$lib/api/ApiUtils';
import type { Grid } from '$lib/types/competition/Grid';
import { error, fail } from '@sveltejs/kit';

export async function load({ params, request }) {
	if (!params.year || !params.weight) error(404, 'Выберите возраст и вес.');
	const query = new URLSearchParams({
		gender: params.gender, ageCategory: params.year, weightCategory: params.weight
	});
	const grids = await getJson<Grid[]>(`competitions/${params.id}/grids`, query);
	return {
		grid: grids[0] ?? null,
		isMobile: /android|iPad|iPhone|iPod/i.test(request.headers.get('user-agent') ?? '')
	};
}

export const actions = {
	selectWinner: async ({ cookies, request, params }) => {
		const form = await request.formData();
		return submitApi(`competitions/${params.id}/grids/${form.get('gridId')}/nodes/${form.get('nodeId')}/winner`,
			cookies, { method: 'PATCH', data: { winnerNodeId: form.get('winnerNodeId') } });
	},
	swapNodes: async ({ cookies, request, params }) => {
		const form = await request.formData();
		return submitApi(`competitions/${params.id}/grids/${form.get('gridId')}/nodes/swap`, cookies, {
			method: 'PATCH',
			data: { firstNodeId: form.get('firstNodeId'), secondNodeId: form.get('secondNodeId') }
		});
	},
	patchPedestal: async ({ cookies, request, params }) => {
		const form = await request.formData();
		const data = medalIds(form);
		if (!data) return fail(422, { message: 'Участник не может занять два призовых места.' });
		return submitApi(`competitions/${params.id}/grids/${form.get('gridId')}/medalists`, cookies,
			{ method: 'PATCH', data });
	},
	downloadGrid: async ({ cookies, params }) => {
		if (!params.year || !params.weight) return fail(422, { message: 'Выберите возраст и вес.' });
		const query = new URLSearchParams({
			gender: params.gender, ageCategory: params.year, weightCategory: params.weight
		});
		return submitApi(`competitions/${params.id}/files/grids`, cookies, { method: 'GET', query });
	},
	generateGrid: async ({ cookies, params }) => {
		if (!params.year || !params.weight) return fail(422, { message: 'Выберите возраст и вес.' });
		return submitApi(`competitions/${params.id}/grids/single`, cookies, {
			method: 'POST',
			data: { gender: params.gender, ageCategory: params.year, weightCategory: params.weight }
		});
	}
};
