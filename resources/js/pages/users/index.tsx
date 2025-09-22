
import AppLayout from '@/layouts/app-layout';
import {
    index as usersIndex,
    create as userCreate,
    edit as userEdit,
    show as userShow,
    destroy as userDestroy,
} from '@/routes/users';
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
import {Badge} from '@/components/ui/badge'
import {Button} from '@/components/ui/button'
import { useCan } from '@/lib/can';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users',
        href: usersIndex().url,
    },
];

type Role = {
    id: number;
    name: string;
}

type User =  {
    id: number;
    name:string;
    email:string;
    roles:Role[]
}


type Props = {
    users: User[];
};

export default function Users({ users }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users" />
            <div className="mx-auto w-full max-w-6xl space-y-4 p-3">
                <div className="overflow-x-auto">
                    {useCan('users.create') && (
                        <Button asChild>
                            <Link href={userCreate().url}>Create User</Link>
                        </Button>
                    )}
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Roles</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="text-center text-sm text-muted-foreground"
                                >
                                    No users found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map(({ id, name, email, roles }) => (
                                <TableRow key={id}>
                                    <TableCell>{id}</TableCell>
                                    <TableCell>
                                        <Link href={userShow(id)}>{name}</Link>
                                    </TableCell>
                                    <TableCell>{email}</TableCell>
                                    <TableCell>
                                        <div className="space-x-2">
                                            {roles.map((role) => (
                                                <Badge>{role.name}</Badge>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-x-3">
                                            <Button variant="secondary" asChild>
                                                <Link href={userShow(id).url}>
                                                    Show
                                                </Link>
                                            </Button>
                                            <Button variant="secondary" asChild>
                                                <Link href={userEdit(id).url}>
                                                    Edit
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                asChild
                                                className="cursor-pointer"
                                            >
                                                <Link
                                                    href={userDestroy(id).url}
                                                    method="delete"
                                                    onBefore={() =>
                                                        confirm(
                                                            `Are you sure you want to delete user "${name}"?`,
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
