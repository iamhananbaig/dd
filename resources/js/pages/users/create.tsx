import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import {
    create as userCreate,
    index as usersIndex,
    store as userStore,
} from '@/routes/users';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import * as React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Users', href: usersIndex().url },
    { title: 'Create', href: userCreate().url },
];

type Role = { id: number; name: string };
type Props = { roles: Role[] };

export default function CreateUser({ roles }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
        roles: number[]; // <-- array of role IDs
    }>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [],
    });

    const allRoleIds = React.useMemo(() => roles.map((r) => r.id), [roles]);
    const allSelected =
        allRoleIds.length > 0 &&
        allRoleIds.every((id) => data.roles.includes(id));
    const someSelected = data.roles.length > 0 && !allSelected;

    const toggleRole = (id: number, checked: boolean) => {
        setData(
            'roles',
            checked ? [...data.roles, id] : data.roles.filter((x) => x !== id),
        );
    };

    const toggleAll = (checked: boolean) => {
        setData('roles', checked ? [...allRoleIds] : []);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(userStore().url);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="mx-auto w-full max-w-xl space-y-4 p-3">
                <div className="overflow-x-auto">
                    <Button asChild>
                        <Link href={usersIndex().url}>Back to Users</Link>
                    </Button>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-6">
                    <div className="grid gap-6">
                        {/* Name */}
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                type="text"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="name"
                                name="name"
                                placeholder="Full name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.currentTarget.value)
                                }
                                aria-invalid={Boolean(errors.name)}
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        {/* Email */}
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                tabIndex={2}
                                autoComplete="email"
                                name="email"
                                placeholder="email@example.com"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.currentTarget.value)
                                }
                                aria-invalid={Boolean(errors.email)}
                            />
                            <InputError message={errors.email} />
                        </div>

                        {/* Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                tabIndex={3}
                                autoComplete="new-password"
                                name="password"
                                placeholder="Password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.currentTarget.value)
                                }
                                aria-invalid={Boolean(errors.password)}
                            />
                            <InputError message={errors.password} />
                        </div>

                        {/* Confirm Password */}
                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                Confirm password
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                required
                                tabIndex={4}
                                autoComplete="new-password"
                                name="password_confirmation"
                                placeholder="Confirm password"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.currentTarget.value,
                                    )
                                }
                                aria-invalid={Boolean(
                                    errors.password_confirmation,
                                )}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        {/* Roles (multi-select via shadcn Checkbox) */}
                        <fieldset className="grid gap-3 rounded-2xl border p-4">
                            <legend className="px-1 text-sm font-medium text-muted-foreground">
                                Assign roles
                            </legend>

                            {/* Top-level select all */}
                            <div className="mb-1 flex items-center gap-2">
                                <Checkbox
                                    id="roles-select-all"
                                    checked={
                                        someSelected
                                            ? 'indeterminate'
                                            : allSelected
                                    }
                                    onCheckedChange={(val) =>
                                        toggleAll(Boolean(val))
                                    }
                                />
                                <Label
                                    htmlFor="roles-select-all"
                                    className="font-medium"
                                >
                                    Select all
                                </Label>
                            </div>

                            {/* Role list */}
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {roles.map((role) => {
                                    const id = `role-${role.id}`;
                                    const checked = data.roles.includes(
                                        role.id,
                                    );
                                    return (
                                        <div
                                            key={role.id}
                                            className="flex items-center gap-2 rounded-lg border p-2"
                                        >
                                            <Checkbox
                                                id={id}
                                                checked={checked}
                                                onCheckedChange={(val) =>
                                                    toggleRole(
                                                        role.id,
                                                        Boolean(val),
                                                    )
                                                }
                                            />
                                            <Label
                                                htmlFor={id}
                                                className="font-normal"
                                            >
                                                {role.name}
                                            </Label>
                                        </div>
                                    );
                                })}
                            </div>

                            <InputError
                                message={errors.roles}
                                className="mt-2"
                            />
                        </fieldset>

                        <Button
                            type="submit"
                            className="mt-2 w-full"
                            tabIndex={5}
                            data-test="register-user-button"
                            disabled={processing}
                        >
                            {processing && (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                            )}
                            Create account
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
