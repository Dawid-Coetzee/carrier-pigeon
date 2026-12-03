import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/src/components/ui/avatar";
import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar";
import { cn, formatTimeToNow } from "@/src/lib/utils";
import JoinToggle from "@/src/components/ui/join-toggle";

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
        <div className="flex justify-between items-center">
            <div className={cn(
                "flex justify-between items-center gap-2",
                isOnCarrierPage && "justify-start"
            )}>
                {!isOnCarrierPage ? (
                    <>
                        <Avatar className="size-8">
                            <AvatarImage src={carrierAvatar} alt={`c/${carrierName}'s Avatar`} />
                            <AvatarFallback>
                                <DefaultCommunityAvatar className="size-5" />
                            </AvatarFallback>
                        </Avatar>
                        <a 
                            className="hover:text-destructive"
                            href={`/c/${encodeURIComponent(carrierName)}`}
                        >
                            c/{carrierName}
                        </a>
                    </>
                ) : (
                <>
                    <Avatar className="size-8">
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
                    <span>p/{posterName}</span>
                </>
                )}
                <span>•</span>
                {formatTimeToNow(postAge)}
            </div>
            
            {(!isCreator && !isOnCarrierPage) && <JoinToggle carrierId={carrierId} carrierName={carrierName} className="w-12 h-6 text-xs"/>}
        </div>
    );
}