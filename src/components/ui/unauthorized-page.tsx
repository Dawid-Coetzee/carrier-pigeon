import Unauthorized from "../icons/unauthorized";

export function UnauthorizedPage() {
    return (
        <div 
            role="status" 
            aria-label="Loading community" 
            className="flex flex-col fixed inset-0 items-center justify-center text-4xl"
        >
            <Unauthorized className="size-42 mb-6"/> You are not authorized to perform this action.
        </div>
    );
}