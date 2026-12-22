import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";

const providers: NextAuthOptions["providers"] = [
    CredentialsProvider({
        name: "Email",
        credentials: {
            email: { label: "Email", type: "email" },
            password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
            if (!credentials?.email || !credentials?.password) {
                return null;
            }

            const response = await fetch(`${backendUrl}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: credentials.email,
                    password: credentials.password,
                }),
            });

            const data = await response.json();
            if (!response.ok || !data?.user || !data?.token) {
                return null;
            }

            return {
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                image: data.user.image,
                accessToken: data.token,
            };
        },
    }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.unshift(
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        })
    );
}

export const authOptions: NextAuthOptions = {
    providers,
    session: { strategy: "jwt" },
    pages: {
        signIn: "/signin",
    },
    callbacks: {
        async jwt({ token, user, account, profile }) {
            if (user) {
                token.id = user.id;
                token.accessToken = (user as { accessToken?: string }).accessToken;
            }

            if (account?.provider === "google" && profile?.email) {
                const response = await fetch(`${backendUrl}/api/auth/oauth`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-internal-secret": process.env.INTERNAL_AUTH_SECRET || "",
                    },
                    body: JSON.stringify({
                        email: profile.email,
                        name: profile.name,
                        image: (profile as { picture?: string }).picture,
                    }),
                });

                const data = await response.json();
                if (response.ok && data?.user && data?.token) {
                    token.id = data.user.id;
                    token.accessToken = data.token;
                    token.name = data.user.name;
                    token.email = data.user.email;
                    token.picture = data.user.image;
                }
            }

            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                if (token.picture) {
                    session.user.image = token.picture as string;
                }
            }
            session.accessToken = token.accessToken as string | undefined;
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};
