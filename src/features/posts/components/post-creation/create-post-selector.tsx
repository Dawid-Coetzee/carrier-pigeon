import SelectorArrow from "@/src/components/icons/selector-arrow";
import { cn } from "@/src/lib/utils";
import CommunityNavItems from "@/src/features/communities/components/community-create/community-nav-items";
import { Avatar, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar";
import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/src/components/ui/dropdown-menu";
import { buttonVariants } from "@/src/components/ui/button";
import { CommunityOption } from "../../types";

interface CreatePostSelectorProps {
    initialCommunity?: CommunityOption;
    joinedCarriers?: CommunityOption[];
}

export default function CreatePostSelector({ 
    initialCommunity, 
    joinedCarriers 
}: CreatePostSelectorProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger className={cn(buttonVariants({variant: "bordered"}), "self-start")}>
                {initialCommunity ?  (
                    <div className="flex items-center gap-2">
                        <Avatar>
                            <AvatarImage
                                src={initialCommunity.avatar ?? undefined}
                                alt={`c/${initialCommunity.name}'s avatar`}
                            />
                            <AvatarFallback>
                                <DefaultCommunityAvatar />
                            </AvatarFallback>
                        </Avatar>
                        <span>{initialCommunity.name}</span>
                    </div>
                ) : "Select Community"} <SelectorArrow className="h-5 w-7"/>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="min-w-56 max-w-[calc(100vw-2rem)]">
                <CommunityNavItems communities={joinedCarriers || []} isSubmit={true}/>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
