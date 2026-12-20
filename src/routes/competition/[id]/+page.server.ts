import { submitApi } from '$lib/api/ApiUtils';

export const actions = {
	startCompetition: ({ cookies, params }) =>
		submitApi(`competitions/${params.id}/start`, cookies, { method: 'POST' }),
	downloadGrids: ({ cookies, params }) =>
		submitApi(`competitions/${params.id}/files/grids`, cookies, { method: 'GET' }),
	completeCompetition: ({ cookies, params }) =>
		submitApi(`competitions/${params.id}/complete`, cookies, { method: 'POST' })
};
