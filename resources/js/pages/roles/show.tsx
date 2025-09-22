import AppLayout from '@/layouts/app-layout';
import { index as rolesIndex, show as roleShow, edit as roleEdit } from '@/routes/roles';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type Permission = { id: number; name: string; group?: string };
type Role = { id: number; name: string; permissions: Permission[] };

type Props = { role: Role };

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

export default function ShowRole({ role }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Roles', href: rolesIndex().url },
        { title: role.name, href: roleShow(role.id).url },
    ];

    // Normalize and group by module prefix
    const grouped = role.permissions.reduce<Record<string, Set<string>>>((acc, p) => {
        const parts = p.name.split('.');
        const group = (p.group ?? parts[0] ?? 'general').toLowerCase();
        // action = second segment if present; otherwise last segment as fallback
        const raw = parts[1] ?? parts[parts.length - 1] ?? '';
        const action = (ACTION_ALIAS[raw] ?? raw).toLowerCase();

        if (!acc[group]) acc[group] = new Set<string>();
        if (action) acc[group].add(action);
        return acc;
    }, {});

    const sortedGroups = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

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
            <Head title="Role Details" />
            <div className="mx-auto w-full max-w-2xl space-y-6 p-3">
                {/* Header + Back */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">
                            Role: {role.name}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Assigned permissions by module
                        </p>
                    </div>
                    <Button asChild variant="secondary">
                        <Link href={roleEdit(role.id).url}>Edit Role</Link>
                    </Button>
                    <Button asChild variant="secondary">
                        <Link href={rolesIndex().url}>Back to Roles</Link>
                    </Button>
                </div>

                {/* Empty state */}
                {sortedGroups.length === 0 && (
                    <div className="rounded-xl border p-6 text-sm text-muted-foreground">
                        This role has no permissions assigned.
                    </div>
                )}

                {/* Module-wise permissions */}
                <div className="space-y-4">
                    {sortedGroups.map((group) => {
                        const actions = Array.from(grouped[group]).sort(
                            sortActions,
                        );
                        return (
                            <section
                                key={group}
                                className="rounded-xl border p-4"
                            >
                                <div className="mb-2 flex items-center justify-between">
                                    <h2 className="font-medium capitalize">
                                        {group}
                                    </h2>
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
                            </section>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
