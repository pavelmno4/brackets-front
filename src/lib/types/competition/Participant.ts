export interface Participant {
    id: string;
    firstName: string;
    lastName: string;
    middleName: string;
    birthDate: Date;
    ageCategory: string;
    weightCategory: string;
    weight: number | null;
    team: string;
}