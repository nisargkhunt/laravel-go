import { Head, Link } from '@inertiajs/react';
import { cn } from 'cn';
import { CircleCheck, Crown, User as UserIcon, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RoleBadge, VerifiedBadge } from '@/components/user-badges';
import AdminLayout from '@/layouts/AdminLayout';
import type { User } from '@/types';

interface DashboardProps {
    stats: {
        totalUsers: number;
        adminUsers: number;
        verifiedUsers: number;
        standardUsers: number;
    };
    recentUsers: User[];
}

export default function Dashboard({ stats, recentUsers }: DashboardProps) {
    const cards = [
        { title: 'Total Users', value: stats.totalUsers, icon: Users },
        { title: 'Administrators', value: stats.adminUsers, icon: Crown, color: 'text-amber-600' },
        { title: 'Verified Users', value: stats.verifiedUsers, icon: CircleCheck, color: 'text-green-600' },
        { title: 'Standard Users', value: stats.standardUsers, icon: UserIcon, color: 'text-blue-600' },
    ];

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />
            <div className="grid gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold">Dashboard</h1>
                        <p className="text-sm text-muted-foreground">
                            Overview of your application users and access roles
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/users">
                            <Users />
                            Manage Users
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map(({ title, value, icon: Icon, color }) => (
                        <Card key={title}>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{title}</p>
                                <p className={cn('mt-1 flex items-center gap-2 text-2xl font-semibold', color)}>
                                    <Icon className="size-5" />
                                    {value.toLocaleString()}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent Users</CardTitle>
                        <CardAction>
                            <Link href="/admin/users" className="text-sm underline-offset-4 hover:underline">
                                View all
                            </Link>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <RoleBadge role={user.role} />
                                        </TableCell>
                                        <TableCell>
                                            <VerifiedBadge verifiedAt={user.email_verified_at} />
                                        </TableCell>
                                        <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
