import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar"
import { Avatar, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar"
import { SidebarMenuButton, SidebarMenuItem } from "@/src/components/ui/sidebar"
import Link from "next/link"

interface CommunityNavItem {
    id: string;
    name: string;
    avatar: string | null;
}

interface Props {
    communities: CommunityNavItem[];
    isSubmit?: boolean;
}

export default function CommunityNavItems({ communities, isSubmit = false }: Props) {
    if (communities.length === 0) {
        return null;
    }

    return communities.map((community) => (
        <SidebarMenuItem key={community.id}>
            <SidebarMenuButton className="justify-between" asChild>
                <Link href={isSubmit ? `/c/${community.name}/submit` : `/c/${community.name}`}>
                    <div className="flex items-center gap-2">
                        <Avatar>
                            <AvatarImage
                                src={community.avatar ?? undefined}
                                alt={`c/${community.name}'s avatar`}
                            />
                            <AvatarFallback>
                                <DefaultCommunityAvatar />
                            </AvatarFallback>
                        </Avatar>
                        <span className="font-bold">{community.name}</span>
                    </div>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    ));
}