'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { mortgageApi } from '@/lib/api/client';

type PageState = 'loading' | 'accepting' | 'success' | 'error' | 'redirect-register';

function CoApplicantInviteContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { user, isLoading: authLoading } = useAuth();
    const token = searchParams.get('token');

    const [state, setState] = useState<PageState>('loading');
    const [applicationId, setApplicationId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>('');

    useEffect(() => {
        if (!token) {
            setState('error');
            setErrorMessage('No invitation token found in this link. Please check the email you received.');
            return;
        }

        if (authLoading) return;

        if (!user) {
            // Store the token so register/page.tsx can pick it up after signup
            sessionStorage.setItem('coApplicantToken', token);
            setState('redirect-register');
            // Give user a moment to read the message, then redirect
            const t = setTimeout(() => {
                router.push(`/register?coApplicantToken=${encodeURIComponent(token)}`);
            }, 2000);
            return () => clearTimeout(t);
        }

        // User is logged in — accept by token immediately
        setState('accepting');
        mortgageApi
            .post<{ application: { id: string } }>('/co-applicant-invites/accept-by-token', { token })
            .then((resp) => {
                const appId = resp.data?.application?.id;
                setApplicationId(appId || null);
                setState('success');
                // Redirect to the application after 2 seconds
                if (appId) {
                    setTimeout(() => router.push(`/applications/${appId}`), 2000);
                }
            })
            .catch((err) => {
                setState('error');
                setErrorMessage(err?.response?.data?.error || err.message || 'Failed to accept invitation');
            });
    }, [token, user, authLoading, router]);

    if (!token) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <div className="flex justify-center mb-4">
                            <XCircle className="h-12 w-12 text-red-500" />
                        </div>
                        <CardTitle className="text-center">Invalid Link</CardTitle>
                        <CardDescription className="text-center">
                            This invitation link is missing a token. Please check the email you received.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    {state === 'loading' || state === 'accepting' ? (
                        <>
                            <div className="flex justify-center mb-4">
                                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                            </div>
                            <CardTitle className="text-center">
                                {state === 'loading' ? 'Checking...' : 'Accepting Invitation...'}
                            </CardTitle>
                            <CardDescription className="text-center">
                                Please wait while we process your invitation.
                            </CardDescription>
                        </>
                    ) : state === 'redirect-register' ? (
                        <>
                            <div className="flex justify-center mb-4">
                                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
                            </div>
                            <CardTitle className="text-center">Create an Account First</CardTitle>
                            <CardDescription className="text-center">
                                You need an account to accept this invitation. Redirecting you to sign up...
                            </CardDescription>
                        </>
                    ) : state === 'success' ? (
                        <>
                            <div className="flex justify-center mb-4">
                                <CheckCircle className="h-12 w-12 text-green-500" />
                            </div>
                            <CardTitle className="text-center">Invitation Accepted!</CardTitle>
                            <CardDescription className="text-center">
                                You are now a co-applicant on this application.
                                {applicationId && ' Redirecting to the application...'}
                            </CardDescription>
                        </>
                    ) : (
                        <>
                            <div className="flex justify-center mb-4">
                                <XCircle className="h-12 w-12 text-red-500" />
                            </div>
                            <CardTitle className="text-center">Could Not Accept Invitation</CardTitle>
                            <CardDescription className="text-center">{errorMessage}</CardDescription>
                        </>
                    )}
                </CardHeader>
                <CardContent className="flex justify-center gap-4">
                    {state === 'error' && (
                        <Button variant="outline" onClick={() => router.push('/')}>
                            Go Home
                        </Button>
                    )}
                    {state === 'success' && applicationId && (
                        <Button onClick={() => router.push(`/applications/${applicationId}`)}>
                            View Application
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function CoApplicantInvitePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center p-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <CoApplicantInviteContent />
        </Suspense>
    );
}
