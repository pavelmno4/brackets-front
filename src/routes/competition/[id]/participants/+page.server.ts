import { getJson, submitApi } from '$lib/api/ApiUtils';
import type { Grid } from '$lib/types/competition/Grid';

export async function load({ params }) {
	return { grids: await getJson<Grid[]>(`competitions/${params.id}/grids`) };
}

export const actions = {
	generateGrids: async ({ cookies, request, params }) => {
		const form = await request.formData();
		return submitApi(`competitions/${params.id}/grids`, cookies, {
			method: 'POST',
			data: { gender: form.get('gender'), ageCategory: form.get('yearRange') }
		});
	},
	changeVisibility: async ({ cookies, request, params }) => {
		const form = await request.formData();
		return submitApi(`competitions/${params.id}/grids/visibility`, cookies, {
			method: 'PATCH',
			data: {
				gender: form.get('gender'), ageCategory: form.get('yearRange'),
				show: form.get('show') === 'true'
			}
		});
	}
};
