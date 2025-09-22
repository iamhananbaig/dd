import {usePage} from "@inertiajs/react"


type AppPageProps = {
    auth: {
        permissions?: string[];
        roles?: string[];
    };
};
export function useCan(permission: string): boolean {
    const { auth } = usePage<AppPageProps>().props;

    const roles = auth?.roles ?? [];
    const isAdmin = roles.some((r) => (r ?? '').toLowerCase() === 'admin');
    if (isAdmin) return true;
    return (auth?.permissions ?? []).includes(permission);
}
