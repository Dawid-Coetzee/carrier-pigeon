import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { UnauthorizedPage } from "@/src/components/ui/unauthorized-page";
import CreatePostContent from "./create-post-content";
import { CommunityOption } from "../types";
import CreatePostSelector from "./create-post-selector";
import Button from "@/src/components/ui/button";

interface CreatePostPageProps {
    initialCommunity?: CommunityOption;
}


export default async function CreatePost({ initialCommunity }: CreatePostPageProps) {
    const  session = await getAuthSession();


    if (!session) {
        return UnauthorizedPage();
    }

    const joinedCarriers = session?.user
        ? await db.carrier.findMany({
            where: {
                ...(initialCommunity ? { id: { not: initialCommunity.id} }: {}),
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
        <div className="relative mx-auto w-full md:w-9/12 lg:w-7/12 pt-5 flex flex-col">
            <CreatePostSelector initialCommunity={initialCommunity} joinedCarriers={joinedCarriers}/>
            <CreatePostContent className="mt-6"/>
            <Button
                variant={"primary"}
                size={"md"}
                className="self-end mt-2"
                type="submit"
            >
                Post
            </Button>
        </div>
    );
}