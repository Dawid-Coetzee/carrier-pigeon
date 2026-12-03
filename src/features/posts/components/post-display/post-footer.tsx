import { buttonVariants } from "@/src/components/ui/button";


interface PostProps {
    carrierName: string;
    postId: string;
}

export default function PostFooter({
    carrierName,
    postId,
}: PostProps) {
    return (
        <div className="flex justify-between items-center">
            <a href={`/c/${carrierName}/post/${postId}`} className={buttonVariants({variant: "primary"})}>
            
            </a>
        </div>
    ); 
}