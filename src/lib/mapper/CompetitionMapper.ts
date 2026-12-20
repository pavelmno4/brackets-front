import type { Competition } from "$lib/types/competition/Competition";

export type CompetitionDto = Omit<Competition, 'startDate' | 'endDate'> & { startDate: string; endDate: string; };

export function mapToCompetition(json: CompetitionDto): Competition {
    return {
        id: json.id,
        title: json.title,
        startDate: new Date(Date.parse(json.startDate)),
        endDate: new Date(Date.parse(json.endDate)),
        address: json.address,
        imagePath: json.imagePath,
        categories: json.categories,
        stage: json.stage
    }
}