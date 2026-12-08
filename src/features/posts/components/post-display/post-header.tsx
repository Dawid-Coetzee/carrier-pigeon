import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/src/components/ui/avatar";
import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar";
import { cn, formatTimeToNow } from "@/src/lib/utils";
import JoinToggle from "@/src/components/ui/join-toggle";
import Link from "next/link";

interface PostProps {
    postAge: Date;
    carrierAvatar: string | Blob | undefined;
    carrierName: string;
    carrierId: string;
    isCreator: boolean;
    posterName: string | null;
    posterAvatar: string | Blob | undefined;
    isOnCarrierPage: boolean;
}

export default function PostHeader({
    carrierName, 
    isCreator, 
    carrierAvatar, 
    posterName,
    posterAvatar,
    postAge, 
    carrierId, 
    isOnCarrierPage
}: PostProps) {
    return (
        <div className="flex justify-between items-center flex-wrap gap-2 text-xs font-bold md:text-sm">
            <div className={cn(
                "flex min-w-0 flex-1 items-center gap-2",
                isOnCarrierPage && "justify-start"
            )}>
                {!isOnCarrierPage ? (
                    <>
                        <Avatar className="size-8 shrink-0">
                            <AvatarImage src={carrierAvatar} alt={`c/${carrierName}'s Avatar`} />
                            <AvatarFallback>
                                <DefaultCommunityAvatar className="size-5" />
                            </AvatarFallback>
                        </Avatar>
                        <Link
                            className="relative z-20 hover:text-destructive min-w-0 truncate"
                            href={`/c/${encodeURIComponent(carrierName)}`}
                        >
                            c/{carrierName}
                        </Link>
                    </>
                ) : (
                <>
                    <Avatar className="size-8 shrink-0">
                        <AvatarImage 
                            src={posterAvatar} 
                            alt={`p/${posterName}'s Avatar`} 
                            referrerPolicy="no-referrer" 
                        />
                        <AvatarFallback>
                            <span className="sr-only">{`p/${posterName}'s Avatar`}</span>
                            {posterName?.charAt(0) ?? "?"}
                        </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 truncate">p/{posterName}</span>
                </>
                )}
                <span className="shrink-0">•</span>
                <span className="shrink-0 whitespace-nowrap">{formatTimeToNow(postAge)}</span>
            </div>
            
            {(!isCreator && !isOnCarrierPage) && <JoinToggle carrierId={carrierId} carrierName={carrierName} className="relative z-20 w-12 h-6 text-xs min-h-11 shrink-0 px-3"/>}
        </div>
    );
}