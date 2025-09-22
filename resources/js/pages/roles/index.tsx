
import AppLayout from '@/layouts/app-layout';
import {
    index as rolesIndex,
    create as roleCreate,
    edit as roleEdit,
    show as roleShow,
    destroy as roleDestroy,
} from '@/routes/roles';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {Button} from '@/components/ui/button'
import { Badge } from '@/components/ui/badge';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles',
        href: rolesIndex().url,
    },
];

type Permission = {
    id: string;
    name: string;
}

type Role = {
    id: number;
    name: string;
    permissions : Permission[];
};


type Props = {
    roles: Role[];
};

export default function Roles({ roles }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Roles" />
            <div className="mx-auto w-full max-w-6xl space-y-4 p-3">
                <div className="overflow-x-auto">
                    <Button asChild>
                        <Link href={roleCreate().url}>Create Role</Link>
                    </Button>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Permissions</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roles.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="text-center text-sm text-muted-foreground"
                                >
                                    No roles found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            roles.map(({ id, name, permissions }) => (
                                <TableRow key={id}>
                                    <TableCell>{id}</TableCell>
                                    <TableCell>
                                        <Link href={roleShow(id)}>{name}</Link>
                                    </TableCell>
                                    <TableCell className="space-x-2">
                                        {permissions.map((permission) =>
                                        <Badge variant="secondary">{permission.name}</Badge>
                                            )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-x-3">
                                            <Button variant="secondary" asChild>
                                                <Link href={roleShow(id).url}>
                                                    Show
                                                </Link>
                                            </Button>
                                            <Button variant="secondary" asChild>
                                                <Link href={roleEdit(id).url}>
                                                    Edit
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                asChild
                                                className="cursor-pointer"
                                            >
                                                <Link
                                                    href={roleDestroy(id).url}
                                                    method="delete"
                                                    onBefore={() =>
                                                        confirm(
                                                            `Are you sure you want to delete role "${name}"?`,
                                                        )
                                                    }
                                                    preserveScroll
                                                >
                                                    Delete
                                                </Link>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
