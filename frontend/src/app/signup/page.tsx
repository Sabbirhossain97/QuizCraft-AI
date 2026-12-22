import { Suspense } from "react";
import { AuthForm } from "../components/AuthForm";

export default function SignUpPage() {
    return (
        <Suspense fallback={<div className="px-6 py-16 text-muted-foreground">Loading sign up...</div>}>
            <AuthForm mode="signup" />
        </Suspense>
    );
}
