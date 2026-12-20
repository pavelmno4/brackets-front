import { getJson } from '$lib/api/ApiUtils';
import { mapToCompetition, type CompetitionDto } from '$lib/mapper/CompetitionMapper';

export async function load() {
	const items = await getJson<CompetitionDto[]>('competitions/past');
	return { competitions: items.map(mapToCompetition) };
}
