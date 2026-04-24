'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAcceptCoApplicant } from '@/lib/hooks';

function AcceptCoApplicantContent({
    applicationId,
    coApplicantId,
}: {
    applicationId: string;
    coApplicantId: string;
}) {
    const router = useRouter();
    const acceptMutation = useAcceptCoApplicant();
    const [accepted, setAccepted] = useState(false);

    const handleAccept = async () => {
        try {
            await acceptMutation.mutateAsync({ applicationId, coApplicantId });
            setAccepted(true);
            toast.success('You have joined this application as a co-applicant');
            setTimeout(() => router.push(`/applications/${applicationId}`), 2_000);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to accept invitation');
        }
    };

    if (accepted) {
        return (
            <div className="flex justify-center py-16">
                <Card className="w-full max-w-md text-center">
                    <CardContent className="py-12">
                        <span className="text-5xl">✅</span>
                        <h2 className="text-2xl font-bold mt-6">Invitation Accepted</h2>
                        <p className="text-gray-500 mt-2">Redirecting to the application…</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex justify-center py-16">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Co-Applicant Invitation</CardTitle>
                    <CardDescription>
                        You have been invited to join a mortgage application as a co-applicant.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                        By accepting, you will be listed as a co-applicant on this mortgage application.
                    </p>
                    <Button
                        className="w-full"
                        onClick={handleAccept}
                        disabled={acceptMutation.isPending}
                    >
                        {acceptMutation.isPending ? 'Accepting…' : 'Accept Invitation'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

export default function AcceptCoApplicantPage({
    params,
}: {
    params: Promise<{ id: string; coApplicantId: string }>;
}) {
    const { id, coApplicantId } = use(params);

    return (
        <ProtectedRoute>
            <AcceptCoApplicantContent applicationId={id} coApplicantId={coApplicantId} />
        </ProtectedRoute>
    );
}
