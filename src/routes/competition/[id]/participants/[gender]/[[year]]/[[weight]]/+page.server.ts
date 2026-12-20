import { submitApi } from '$lib/api/ApiUtils';
import { fail } from '@sveltejs/kit';

export const actions = {
	patch: async ({ cookies, request, params }) => {
		const form = await request.formData();
		const weight = form.get('weight') ? Number(form.get('weight')) : null;
		if (weight !== null && (!Number.isFinite(weight) || weight <= 0))
			return fail(422, { message: 'Укажите положительный вес.' });
		return submitApi(`competitions/${params.id}/participants/${form.get('id')}`, cookies, {
			method: 'PATCH',
			data: {
				firstName: form.get('firstName'), lastName: form.get('lastName'),
				middleName: form.get('middleName'), team: form.get('team'),
				weightCategory: form.get('weightCategory'), weight
			}
		});
	},
	deleteParticipant: async ({ cookies, request, params }) => {
		const form = await request.formData();
		return submitApi(`competitions/${params.id}/participants/${form.get('id-for-delete')}`,
			cookies, { method: 'DELETE' });
	}
};
