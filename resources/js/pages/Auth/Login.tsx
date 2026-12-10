import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import type { FormEvent } from 'react';
import FormField from '@/components/form-field';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SharedPageProps } from '@/types';

export default function Login() {
    const { props } = usePage<SharedPageProps>();
    const appName = props.name ?? 'Laravel';

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title="Sign In" />
            <div className="flex min-h-screen items-center justify-center bg-muted p-6">
                <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">{appName} Admin</CardTitle>
                        <CardDescription>Sign in with your administrator account</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid gap-5">
                            <FormField id="email" label="Email" error={errors.email}>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="admin@example.com"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    aria-invalid={Boolean(errors.email)}
                                    autoComplete="email"
                                    autoFocus
                                    required
                                />
                            </FormField>

                            <FormField id="password" label="Password" error={errors.password}>
                                <PasswordInput
                                    id="password"
                                    placeholder="Password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    aria-invalid={Boolean(errors.password)}
                                    autoComplete="current-password"
                                    required
                                />
                            </FormField>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', checked === true)}
                                />
                                <Label htmlFor="remember" className="font-normal">
                                    Remember me
                                </Label>
                            </div>

                            <Button type="submit" size="lg" disabled={processing}>
                                {processing && <LoaderCircle className="animate-spin" />}
                                Sign In
                            </Button>
                        </form>

                        <div className="mt-4 text-center">
                            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                                Back to home
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
