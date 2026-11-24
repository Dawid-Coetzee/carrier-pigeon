import Spinner from "../icons/spinner";

export function PageLoading() {
    return (
        <div 
            role="status" 
            aria-label="Loading community" 
            className="fixed inset-0 flex items-center justify-center"
        >
            <Spinner className="size-36 animate-spin" />
        </div>
    );
}
