import { requestApi } from "$lib/api/ApiUtils";
import { redirect } from "@sveltejs/kit";

export async function load({ cookies }) {
    let user_session = cookies.get('user_session')

    if (user_session !== undefined) {
        await requestApi('logout', { method: 'POST', session: user_session })
        cookies.delete('user_session', { path: '/' })
    }

    redirect(301, '/upcoming')
}