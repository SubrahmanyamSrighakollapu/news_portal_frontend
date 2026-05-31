'use client';

import { Card, CardBody, CardHeader } from '@/components/ui/Card';

export default function UsersPage() {
    return (
        <Card>
            <CardHeader
                title="User Management"
                subtitle="Manage editors, journalists, and users"
            />
            <CardBody>
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                        <svg className="h-6 w-6 text-muted-foreground" viewBox="0 0 24 24" fill="none">
                            <path d="M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                    </div>
                    <div className="text-sm font-medium text-foreground">Coming Soon</div>
                    <div className="mt-1 max-w-xs text-xs text-muted-foreground">
                        Backend APIs for listing and managing users will be wired here in the next phase.
                    </div>
                </div>
            </CardBody>
        </Card>
    );
}
