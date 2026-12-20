import type { Participant } from "../types/competition/Participant";

export type ParticipantDto = Omit<Participant, 'birthDate'> & { birthDate: string; };

export function mapToParticipant(json: ParticipantDto): Participant {
    return {
        id: json.id,
        firstName: json.firstName,
        lastName: json.lastName,
        middleName: json.middleName,
        birthDate: new Date(Date.parse(json.birthDate)),
        ageCategory: json.ageCategory,
        weightCategory: json.weightCategory,
        weight: json.weight,
        team: json.team
    };
}