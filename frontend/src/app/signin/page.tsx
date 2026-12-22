import { Suspense } from "react";
import { AuthForm } from "../components/AuthForm";

export default function SignInPage() {
    return (
        <Suspense fallback={<div className="px-6 py-16 text-muted-foreground">Loading sign in...</div>}>
            <AuthForm mode="signin" />
        </Suspense>
    );
}
