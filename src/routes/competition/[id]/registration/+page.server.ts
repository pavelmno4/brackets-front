import { getJson, submitApi } from '$lib/api/ApiUtils';

export async function load({ params, parent }) {
	const { competition } = await parent();
	const teams = await getJson<string[]>(`competitions/${params.id}/participants/teams`);
	return { categories: competition.categories, teams };
}

export const actions = {
	default: async ({ request, params, cookies }) => {
		const data = await request.formData();
		return submitApi(`competitions/${params.id}/participants`, cookies, {
			method: 'POST',
			data: {
				firstName: data.get('firstName'),
				lastName: data.get('lastName'),
				middleName: data.get('middleName'),
				birthDate: data.get('birthDate'),
				gender: data.get('gender'),
				ageCategory: data.get('ageCategory'),
				weightCategory: data.get('weightCategory'),
				rank: data.get('rank'),
				settlement: data.get('settlement'),
				coachFullName: data.get('coachFullName'),
				team: data.get('team')
			}
		});
	}
};
