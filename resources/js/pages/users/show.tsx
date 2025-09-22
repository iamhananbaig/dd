import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { edit as userEdit, show as userShow, index as usersIndex } from '@/routes/users';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import * as React from 'react';

type User = { id: number; name: string; email: string };
type Permission = { id: number; name: string };
type Props = { user: User; roles: string[]; permissions: Permission[] };

const ACTION_ALIAS: Record<string, string> = {
    destroy: 'delete',
    delete: 'delete',
    edit: 'update',
    update: 'update',
    index: 'view',
    show: 'view',
    view: 'view',
    store: 'create',
    create: 'create',
};

const ACTION_ORDER = ['view', 'create', 'update', 'delete'];

export default function ShowUser({ user, permissions, roles }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Users', href: usersIndex().url },
        { title: user.name, href: userShow(user.id).url },
    ];

    // Build { [module]: Set<action> }
    const grouped = React.useMemo(() => {
        const map: Record<string, Set<string>> = {};
        for (const p of permissions) {
            const parts = p.name.split('.');
            const module = (parts[0] ?? 'general').toLowerCase();
            const raw = (parts[1] ?? parts[parts.length - 1] ?? '').toLowerCase();
            const action = ACTION_ALIAS[raw] ?? raw;
            if (!action) continue;
            (map[module] ??= new Set()).add(action);
        }
        return map;
    }, [permissions]);

    const modules = React.useMemo(
        () => Object.keys(grouped).sort((a, b) => a.localeCompare(b)),
        [grouped]
    );

    const sortActions = (a: string, b: string) => {
        const ia = ACTION_ORDER.indexOf(a);
        const ib = ACTION_ORDER.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.localeCompare(b);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Details" />

            <div className="mx-auto w-full max-w-2xl space-y-6 p-3">
                {/* Header + CTAs */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">{user.name}</h1>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="flex gap-2">
                        <Button asChild>
                            <Link href={userEdit(user.id).url}>Edit User</Link>
                        </Button>
                        <Button asChild variant="secondary">
                            <Link href={usersIndex().url}>Back to Users</Link>
                        </Button>

                    </div>
                </div>

                {/* Roles */}
                <section className="rounded-xl border p-4">
                    <h2 className="mb-2 text-sm font-medium text-muted-foreground">Roles</h2>
                    {roles.length ? (
                        <div className="flex flex-wrap gap-2">
                            {roles.map((r) => (
                                <span
                                    key={r}
                                    className="inline-flex items-center rounded-full border px-2 py-1 text-xs capitalize"
                                >
                  {r}
                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No roles assigned.</p>
                    )}
                </section>

                {/* Permissions (module-wise) */}
                <section className="space-y-4">
                    <h2 className="text-sm font-medium text-muted-foreground">Permissions</h2>

                    {modules.length === 0 && (
                        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
                            No permissions (direct or via roles).
                        </div>
                    )}

                    {modules.map((module) => {
                        const actions = Array.from(grouped[module]).sort(sortActions);
                        return (
                            <div key={module} className="rounded-xl border p-4">
                                <div className="mb-2 flex items-center justify-between">
                                    <h3 className="capitalize font-medium">{module}</h3>
                                    <span className="text-xs text-muted-foreground">
                    {actions.length} actions
                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {actions.map((action) => (
                                        <span
                                            key={action}
                                            className="inline-flex items-center rounded-full border px-2 py-1 text-xs"
                                        >
                      {action}
                    </span>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </section>
            </div>
        </AppLayout>
    );
}
