import Unauthorized from "../icons/unauthorized";

export function UnauthorizedPage() {
    return (
        <main className="flex flex-col fixed inset-0 items-center justify-center text-4xl">
            <Unauthorized className="size-42 mb-6" />
            <h1>Access denied</h1>
            <p>You are not authorized to perform this action.</p>
        </main>
    );
}