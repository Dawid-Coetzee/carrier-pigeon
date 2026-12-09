import { PageLoading } from "@/src/components/ui/page-loading";
import UserNameForm from "@/src/components/ui/user-name-form";
import { authOptions, getAuthSession } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata = {
    title: "Settings",
    description: "Manage account and website settings."
}

export default function Page() {
    return (
        <Suspense fallback={PageLoading()}>
            <SettingsContent />
        </Suspense>
    )
}

async function SettingsContent() {
    const session = await getAuthSession();

    if (!session?.user) {
        redirect(authOptions.pages?.signIn || "/sign-in");
    }

    return (
        <div
            className="max-w-4xl mx-auto py-12 flex justify-center"
        >
            <div className="flex flex-col items-center gap-8 w-full ">
                <h1 className="font-bold text-3xl md:text-4xl">Settings</h1>
                <UserNameForm user={{
                    id: session?.user.id,
                    username: session?.user.username || "",
                }} />
            </div>
        </div>
    );
}
