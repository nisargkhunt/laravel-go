import { Badge } from '@/components/ui/badge';
import type { UserRole } from '@/types';

export function RoleBadge({ role }: { role: UserRole }) {
    return (
        <Badge
            variant="outline"
            className={
                role === 'admin'
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-blue-300 bg-blue-50 text-blue-700'
            }
        >
            {role.toUpperCase()}
        </Badge>
    );
}

export function VerifiedBadge({ verifiedAt }: { verifiedAt: string | null }) {
    return verifiedAt ? (
        <Badge variant="outline" className="border-green-300 bg-green-50 text-green-700">
            Verified
        </Badge>
    ) : (
        <Badge variant="outline" className="text-muted-foreground">
            Unverified
        </Badge>
    );
}
