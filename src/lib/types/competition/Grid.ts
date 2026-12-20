import type { Gender } from "./Gender";

export interface Grid {
    id: string;
    gender: Gender;
    ageCategory: string;
    weightCategory: string;
    nodes: Array<Node>;
    edges: Array<Edge>;
    firstPlaceParticipantId: string | null;
    secondPlaceParticipantId: string | null;
    thirdPlaceParticipantId: string | null;
    show: boolean;
}

export interface Node {
    id: string;
    data: {
        participantId: string;
        winner: boolean;
    } | null;
}

export interface Edge {
    id: string;
    source: string;
    target: string;
}