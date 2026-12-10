import { Head, router, useForm, usePage } from '@inertiajs/react';
import { LoaderCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import FormField from '@/components/form-field';
import PasswordInput from '@/components/password-input';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RoleBadge, VerifiedBadge } from '@/components/user-badges';
import AdminLayout from '@/layouts/AdminLayout';
import type { Paginator, SharedPageProps, User, UserRole } from '@/types';

interface UsersIndexProps {
    users: Paginator<User>;
    filters: {
        search?: string;
        role?: string;
    };
}

export default function UsersIndex({ users, filters }: UsersIndexProps) {
    const { props } = usePage<SharedPageProps>();
    const currentUser = props.auth?.user;

    const [search, setSearch] = useState(filters.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters.role || 'all');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        email: '',
        role: 'user' as UserRole,
        password: '',
    });

    const applyFilters = (nextSearch: string, nextRole: string, page = 1) => {
        router.get(
            '/admin/users',
            {
                ...(nextSearch ? { search: nextSearch } : {}),
                ...(nextRole && nextRole !== 'all' ? { role: nextRole } : {}),
                ...(page > 1 ? { page } : {}),
            },
            { preserveState: true, replace: true },
        );
    };

    const openCreateModal = () => {
        setEditingUser(null);
        reset();
        clearErrors();
        setModalOpen(true);
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        clearErrors();
        setData({
            name: user.name,
            email: user.email,
            role: user.role,
            password: '',
        });
        setModalOpen(true);
    };

    // editingUser is left in place so the title doesn't change during the closing animation.
    const closeModal = () => {
        setModalOpen(false);
        clearErrors();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            put(`/admin/users/${editingUser.id}`, {
                onSuccess: () => closeModal(),
            });
            return;
        }

        post('/admin/users', {
            onSuccess: () => closeModal(),
        });
    };

    return (
        <AdminLayout title="Users" breadcrumbs={[{ title: 'Users' }]}>
            <Head title="Users — Admin" />
            <div className="grid gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Users</h1>
                        <p className="text-sm text-muted-foreground">Manage user accounts and administrator roles</p>
                    </div>
                    <Button onClick={openCreateModal}>
                        <Plus />
                        New User
                    </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                    <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters(search, roleFilter);
                        }}
                    >
                        <Input
                            type="search"
                            placeholder="Search name or email"
                            aria-label="Search name or email"
                            className="w-64"
                            value={search}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearch(value);
                                if (value === '') {
                                    applyFilters('', roleFilter);
                                }
                            }}
                        />
                        <Button type="submit" variant="outline" size="icon" aria-label="Search">
                            <Search />
                        </Button>
                    </form>
                    <Select
                        value={roleFilter}
                        onValueChange={(value) => {
                            setRoleFilter(value);
                            applyFilters(search, value);
                        }}
                    >
                        <SelectTrigger className="w-40" aria-label="Filter by role">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Roles</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-18">ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead className="w-30">Role</TableHead>
                            <TableHead className="w-30">Verified</TableHead>
                            <TableHead className="w-45">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.data.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    No users found
                                </TableCell>
                            </TableRow>
                        )}
                        {users.data.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>{user.id}</TableCell>
                                <TableCell className="font-medium">{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <RoleBadge role={user.role} />
                                </TableCell>
                                <TableCell>
                                    <VerifiedBadge verifiedAt={user.email_verified_at} />
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => openEditModal(user)}>
                                            <Pencil />
                                            Edit
                                        </Button>
                                        <DeleteUserButton user={user} disabled={currentUser?.id === user.id} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                {users.total > 0 && (
                    <div className="flex flex-wrap items-center justify-end gap-3 text-sm text-muted-foreground">
                        <span>
                            {users.from}-{users.to} of {users.total} users
                        </span>
                        <span>
                            Page {users.current_page} of {users.last_page}
                        </span>
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={users.current_page <= 1}
                            onClick={() => applyFilters(search, roleFilter, users.current_page - 1)}
                        >
                            Previous
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={users.current_page >= users.last_page}
                            onClick={() => applyFilters(search, roleFilter, users.current_page + 1)}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>

            <Dialog open={modalOpen} onOpenChange={(open) => !open && closeModal()}>
                <DialogContent aria-describedby={undefined}>
                    <DialogHeader>
                        <DialogTitle>{editingUser ? `Edit ${editingUser.name}` : 'Create User'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="grid gap-4">
                        <FormField id="name" label="Name" error={errors.name}>
                            <Input
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                aria-invalid={Boolean(errors.name)}
                                placeholder="Jane Doe"
                                required
                            />
                        </FormField>

                        <FormField id="email" label="Email" error={errors.email}>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                aria-invalid={Boolean(errors.email)}
                                placeholder="jane@example.com"
                                required
                            />
                        </FormField>

                        <FormField id="role" label="Role" error={errors.role}>
                            <Select value={data.role} onValueChange={(value) => setData('role', value as UserRole)}>
                                <SelectTrigger id="role" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField
                            id="password"
                            label={editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                            error={errors.password}
                        >
                            <PasswordInput
                                id="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                aria-invalid={Boolean(errors.password)}
                                placeholder="Minimum 8 characters"
                                autoComplete="new-password"
                                required={!editingUser}
                            />
                        </FormField>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={closeModal}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing && <LoaderCircle className="animate-spin" />}
                                {editingUser ? 'Save Changes' : 'Create User'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

function DeleteUserButton({ user, disabled }: { user: User; disabled: boolean }) {
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    disabled={disabled}
                >
                    <Trash2 />
                    Delete
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete user?</AlertDialogTitle>
                    <AlertDialogDescription>Are you sure you want to delete {user.name}?</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        onClick={() => router.delete(`/admin/users/${user.id}`, { preserveScroll: true })}
                    >
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
