import type { DefaultSession } from "next-auth";

type userId = string;

declare module "next-auth/jwt" {
    interface JWT {
        id: userId;
        username?: string | null;
    }
}

declare module "next-auth" {
    interface Session {
        user: {
            id: userId;
            username?: string | null;
        } & DefaultSession["user"];
    }
}