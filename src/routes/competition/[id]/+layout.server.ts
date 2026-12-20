import { getJson } from '$lib/api/ApiUtils';
import { mapToCompetition, type CompetitionDto } from '$lib/mapper/CompetitionMapper';

export async function load({ params }) {
	const item = await getJson<CompetitionDto>(`competitions/${params.id}`);
	return { competition: mapToCompetition(item) };
}
