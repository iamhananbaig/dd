import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import {
    edit as roleEdit,
    index as rolesIndex,
    update as roleUpdate,
} from '@/routes/roles';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import React from 'react';

type Permission = {
    id: number;
    name: string;
    group?: string;
};

type Props = {
    permissions: Permission[];
    role: Role;
    rolePermissionIds: number[];
};

type Role = { id: number; name: string};

export default function EditRole({ rolePermissionIds, role, permissions }: Props) {
    console.log(rolePermissionIds);
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Roles', href: rolesIndex().url },
        { title: 'Edit', href: roleEdit(role.id).url },
    ];

    // Group permissions by module (prefix before ".")
    const grouped = permissions.reduce<Record<string, Permission[]>>(
        (acc, p) => {
            const g =
                p.group ??
                (p.name.includes('.') ? p.name.split('.')[0] : 'general');
            (acc[g] ||= []).push(p);
            return acc;
        },
        {},
    );

    const { data, setData, put, processing, errors } = useForm<{
        name: string;
        permissions: number[];
    }>({
        name: role.name || '',
        permissions: rolePermissionIds || [],
    });

    const isChecked = (id: number) => data.permissions.includes(id);

    const togglePermission = (id: number, checked: boolean) => {
        setData(
            'permissions',
            checked
                ? [...data.permissions, id]
                : data.permissions.filter((x) => x !== id),
        );
    };

    const groupIds = (group: string) => grouped[group].map((p) => p.id);

    const isGroupAll = (group: string) =>
        groupIds(group).every((id) => data.permissions.includes(id));

    const isGroupSome = (group: string) => {
        const ids = groupIds(group);
        const count = ids.filter((id) => data.permissions.includes(id)).length;
        return count > 0 && count < ids.length;
    };

    const toggleGroup = (group: string, checked: boolean) => {
        const ids = groupIds(group);
        setData(
            'permissions',
            checked
                ? Array.from(new Set([...data.permissions, ...ids]))
                : data.permissions.filter((id) => !ids.includes(id)),
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(roleUpdate(role.id).url);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Role" />
            <div className="mx-auto w-full max-w-2xl space-y-6 p-3">
                <div className="overflow-x-auto">
                    <Button asChild variant="secondary">
                        <Link href={rolesIndex().url}>Back to Roles</Link>
                    </Button>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-6">
                    {/* Role name */}
                    <div className="grid gap-2">
                        <Label htmlFor="name">Role name</Label>
                        <Input
                            id="name"
                            type="text"
                            required
                            autoFocus
                            name="name"
                            placeholder="e.g. Administrator"
                            autoComplete="off"
                            value={data.name}
                            onChange={(e) =>
                                setData('name', e.currentTarget.value)
                            }
                            aria-invalid={Boolean(errors.name)}
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <fieldset className="grid gap-4 rounded-2xl border p-4">
                        <legend className="px-1 text-sm font-medium text-muted-foreground">
                            Permissions
                        </legend>

                        <div className="space-y-5">
                            {Object.keys(grouped)
                                .sort()
                                .map((group) => {
                                    const all = isGroupAll(group);
                                    const some = isGroupSome(group);

                                    return (
                                        <div
                                            key={group}
                                            className="rounded-xl p-3"
                                        >
                                            <div className="mb-2 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Checkbox
                                                        id={`group-${group}`}
                                                        checked={
                                                            some
                                                                ? 'indeterminate'
                                                                : all
                                                        }
                                                        onCheckedChange={(
                                                            val,
                                                        ) =>
                                                            toggleGroup(
                                                                group,
                                                                Boolean(val),
                                                            )
                                                        }
                                                    />
                                                    <Label
                                                        htmlFor={`group-${group}`}
                                                        className="capitalize"
                                                    >
                                                        {group}
                                                    </Label>
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {
                                                        groupIds(group).filter(
                                                            (id) =>
                                                                data.permissions.includes(
                                                                    id,
                                                                ),
                                                        ).length
                                                    }
                                                    /{groupIds(group).length}{' '}
                                                    selected
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                                {grouped[group]
                                                    .sort((a, b) =>
                                                        a.name.localeCompare(
                                                            b.name,
                                                        ),
                                                    )
                                                    .map((p) => {
                                                        const id = `perm-${p.id}`;
                                                        const checked =
                                                            isChecked(p.id);
                                                        return (
                                                            <div
                                                                key={p.id}
                                                                className="flex items-center gap-2 rounded-lg p-2"
                                                            >
                                                                <Checkbox
                                                                    id={id}
                                                                    checked={
                                                                        checked
                                                                    }
                                                                    onCheckedChange={(
                                                                        val,
                                                                    ) =>
                                                                        togglePermission(
                                                                            p.id,
                                                                            Boolean(
                                                                                val,
                                                                            ),
                                                                        )
                                                                    }
                                                                />
                                                                <Label
                                                                    htmlFor={id}
                                                                    className="font-normal"
                                                                >
                                                                    {p.name}
                                                                </Label>
                                                            </div>
                                                        );
                                                    })}
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>

                        <InputError
                            message={errors.permissions}
                            className="mt-2"
                        />
                    </fieldset>

                    <Button
                        type="submit"
                        className="mt-2 w-full"
                        disabled={processing}
                    >
                        {processing && (
                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Update Role
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
