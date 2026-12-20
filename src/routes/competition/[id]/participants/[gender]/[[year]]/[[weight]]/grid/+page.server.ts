import { medalIds } from '$lib/util/gridRules';
import { GET, PATCH, POST } from "$lib/api/ApiUtils";
import type { Grid } from "$src/lib/types/competition/Grid.js";
import { fail } from "@sveltejs/kit";

export async function load({ params, request }) {
    const searchParams: URLSearchParams = new URLSearchParams();
    searchParams.set('gender', params.gender)
    if (params.year !== undefined) searchParams.set('ageCategory', params.year);
    if (params.weight !== undefined) searchParams.set('weightCategory', params.weight);

    const grids: Array<Grid> | null = await GET(`competitions/${params.id}/grids`, searchParams)
        .then(response => {
            if (response.status === 204) return null;
            return response.json();
        });

    const userAgent: string = request.headers.get('user-agent') || '';
    const isMobile: boolean = /android|iPad|iPhone|iPod/i.test(userAgent);

    return {
        grid: grids?.[0],
        isMobile: isMobile
    };
}

export const actions = {
    selectWinner: async ({ cookies, request, params }) => {
        const user_session = cookies.get('user_session');
        const data: FormData = await request.formData();

        return await PATCH(`competitions/${params.id}/grids/${data.get('gridId')}/nodes/${data.get('nodeId')}/winner`,
            {
                'Content-Type': 'application/json',
                'Cookie': `user_session=${user_session}`
            },
            {
                winnerNodeId: data.get('winnerNodeId')
            })
            .then(response => response.json());
    },
    swapNodes: async ({ cookies, request, params }) => {
        const user_session = cookies.get('user_session');
        const data: FormData = await request.formData();

        return await PATCH(`competitions/${params.id}/grids/${data.get('gridId')}/nodes/swap`,
            {
                'Content-Type': 'application/json',
                'Cookie': `user_session=${user_session}`
            },
            {
                firstNodeId: data.get('firstNodeId'),
                secondNodeId: data.get('secondNodeId')
            })
            .then(response => response.json());
    },
    patchPedestal: async ({ cookies, request, params }) => {
        const user_session = cookies.get('user_session');
        const data: FormData = await request.formData();

        const places = medalIds(data);
        if (!places) return fail(422, { message: 'Участник не может занять два призовых места.' });

        return await PATCH(`competitions/${params.id}/grids/${data.get('gridId')}/medalists`,
            {
                'Content-Type': 'application/json',
                'Cookie': `user_session=${user_session}`
            },
            places)
            .then(response => response.json());
    },
    downloadGrid: async ({ cookies, params }) => {
        const user_session = cookies.get('user_session');

        const response = await GET(`/competitions/${params.id}/files/grids?gender=${params.gender}&ageCategory=${params.year}&weightCategory=${params.weight}`,
            undefined,
            {
                'Content-Type': 'application/json',
                'Cookie': `user_session=${user_session}`
            }
        );

        if (!response.ok) {
            return fail(400, {});
        }
    },
    generateGrid: async ({ cookies, params }) => {
        const user_session = cookies.get('user_session');
        if (!params.year || !params.weight) return fail(422, { message: 'Выберите возраст и вес.' });
        return await POST(`competitions/${params.id}/grids/single`,
            {
                'Content-Type': 'application/json',
                'Cookie': `user_session=${user_session}`
            },
            { gender: params.gender, ageCategory: params.year, weightCategory: params.weight })
            .then(response => response.json());
    },
}
