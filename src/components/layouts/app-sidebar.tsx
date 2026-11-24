import { Home, Popular, Explore, All } from "@/src/components/icons/sidebar-icons";

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarSeparator
} from "@/src/components/ui/sidebar";
import AppSidebarMenuLink from "./app-sidebar-menu-link";
import AppSidebarMenuCollapsible from "./app-sidebar-menu-collapsible";
import { Settings } from "../icons/settings";
import CommunityNavItems from "@/src/features/communities/components/community-create/community-nav-items";
import CommunityCreateDialog from "@/src/features/communities/components/community-create/community-create-dialog";
import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { GoTrueAdminApi } from "@supabase/supabase-js";

export async  function AppSidebar() {
    const session = await getAuthSession();

    const joinedCarriers = session?.user
        ? await db.carrier.findMany({
            where: {
                pigeons: {
                    some: {
                        userId: session.user.id,
                    },
                },
            },

            select: {
                id: true,
                name: true,
                avatar: true,
            },

            orderBy: {
                name: "asc",
            }
        }) : [];

    return (
    <Sidebar>
        <SidebarContent>
        <SidebarGroup>
            <SidebarGroupContent>
            <SidebarMenu>
                <SidebarMenuItem key={"Home"}>
                    <AppSidebarMenuLink 
                        title="Home"
                        url="/"
                        icon={<Home />}
                        selected={<Home className="text-primary-button-active"/>}
                    />
                    {session?.user ? <><AppSidebarMenuLink 
                        title="Manage Communities" 
                        url="/communities"
                        icon={<Settings />}
                        selected={<Settings className="text-primary-button-active" />}
                    />
                    <CommunityCreateDialog /></>: ""}
                </SidebarMenuItem>
            </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>

        {session?.user ? <SidebarSeparator /> : ""}

        {session?.user ? <AppSidebarMenuCollapsible title="Communities">
            <SidebarMenu>
                <CommunityNavItems communities={joinedCarriers} />
            </SidebarMenu>
        </AppSidebarMenuCollapsible> : ""}

        </SidebarContent>
    </Sidebar>
    );
}