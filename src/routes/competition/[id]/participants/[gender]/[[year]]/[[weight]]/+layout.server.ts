import { getJson } from "$lib/api/ApiUtils";
import { mapToParticipant, type ParticipantDto } from "$src/lib/mapper/ParticipantMapper.js";

export async function load({ params }) {
    const searchParams: URLSearchParams = new URLSearchParams();
    searchParams.set('gender', params.gender)
    if (params.year !== undefined) searchParams.set('ageCategory', params.year);
    if (params.weight !== undefined) searchParams.set('weightCategory', params.weight);

    const items = await getJson<ParticipantDto[]>(`competitions/${params.id}/participants`, searchParams);
    return { participants: items.map(mapToParticipant) };
}
