import { Link, router, usePage } from '@inertiajs/react';
import { cn } from 'cn';
import { ChevronRight, House, LayoutDashboard, LogOut, PanelLeft, User as UserIcon, Users } from 'lucide-react';
import { Fragment, type ReactNode, useEffect, useState } from 'react';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RoleBadge } from '@/components/user-badges';
import type { SharedPageProps } from '@/types';

interface AdminLayoutProps {
    title: string;
    breadcrumbs?: { title: string; href?: string }[];
    children: ReactNode;
}

const navigation = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/', label: 'Back to Site', icon: House },
];

export default function AdminLayout({ title, breadcrumbs, children }: AdminLayoutProps) {
    const [collapsed, setCollapsed] = useState(false);
    const { url, props, flash } = usePage<SharedPageProps>();

    const user = props.auth?.user;
    const appName = props.name ?? 'Admin';
    const message = flash?.toast;

    useEffect(() => {
        if (typeof message === 'string' && message.length > 0) {
            toast.success(message);
        }
    }, [message]);

    const activeHref = url.startsWith('/admin/users') ? '/admin/users' : '/admin';
    const crumbs = [{ title: 'Admin', href: '/admin' }, ...(breadcrumbs ?? [{ title }])];

    return (
        <div className="flex min-h-screen bg-muted">
            <aside
                className={cn(
                    'shrink-0 bg-neutral-950 text-neutral-300 transition-[width]',
                    collapsed ? 'w-16' : 'w-58',
                )}
            >
                <div
                    className={cn(
                        'flex h-16 items-center border-b border-white/10 font-bold tracking-tight text-white',
                        collapsed ? 'justify-center' : 'px-5',
                    )}
                >
                    {collapsed ? appName.slice(0, 1).toUpperCase() : `${appName} Admin`}
                </div>
                <nav className="grid gap-1 p-2">
                    {navigation.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            title={collapsed ? label : undefined}
                            aria-label={label}
                            aria-current={href === activeHref ? 'page' : undefined}
                            className={cn(
                                'flex h-10 items-center gap-3 rounded-md text-sm transition-colors hover:bg-white/10 hover:text-white',
                                collapsed ? 'justify-center' : 'px-3',
                                href === activeHref && 'bg-white/15 text-white',
                            )}
                        >
                            <Icon className="size-4 shrink-0" />
                            {!collapsed && label}
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-16 items-center justify-between gap-4 border-b bg-background px-6">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCollapsed(!collapsed)}
                            aria-label="Toggle sidebar"
                        >
                            <PanelLeft />
                        </Button>
                        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted-foreground">
                            {crumbs.map((crumb, index) => (
                                <Fragment key={crumb.title}>
                                    {index > 0 && <ChevronRight className="size-3.5" />}
                                    {crumb.href ? (
                                        <Link href={crumb.href} className="hover:text-foreground">
                                            {crumb.title}
                                        </Link>
                                    ) : (
                                        <span className="text-foreground">{crumb.title}</span>
                                    )}
                                </Fragment>
                            ))}
                        </nav>
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-10 gap-2 px-2">
                                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <UserIcon className="size-3.5" />
                                </span>
                                <span>{user?.name ?? 'Admin'}</span>
                                <RoleBadge role={user?.role ?? 'admin'} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-52">
                            <DropdownMenuLabel>
                                <div>{user?.name}</div>
                                <div className="text-xs font-normal text-muted-foreground">{user?.email}</div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onSelect={() => router.post('/logout')}>
                                <LogOut />
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </header>

                <main className="m-6 flex-1 rounded-lg bg-background p-6">{children}</main>
            </div>

            <Toaster position="top-center" richColors />
        </div>
    );
}
