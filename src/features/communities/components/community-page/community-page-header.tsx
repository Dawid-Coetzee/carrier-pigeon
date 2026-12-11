import Image from "next/image";
import {
    Card,
    CardHeader,
    CardTitle,
} from "@/src/components/ui/card";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/src/components/ui/avatar";
import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar";
import { buttonVariants } from "@/src/components/ui/button";
import Plus from "@/src/components/icons/plus";
import Link from "next/link";
import JoinToggle from "@/src/components/ui/join-toggle";

interface props {
    name: string;
    banner: string | undefined;
    avatar: string | undefined;
    carrierId: string;
    session: boolean;
    isCreator: boolean;
}

export default function CommunityPageHeader({
    name,
    banner,
    avatar,
    carrierId,
    session,
    isCreator,
}: props) {
    return (
    <Card className="relative -mt-4 md:mx-auto md:my-2 w-full rounded-none md:rounded-md md:w-11/12 p-0 [background:transparent] ring-0 lg:w-10/12 mb-4">
        <CardHeader className="flex md:pt-10 flex-col gap-0 px-0 mx-auto w-screen md:max-w-257 rounded-none md:rounded-md">
            <div className="relative aspect-1028/128 w-full overflow-hidden md:rounded-md bg-primary-button-active">
                {banner && (
                <Image
                    src={banner}
                    alt={`c/${name}'s Banner`}
                    fill
                    className="object-fill"
                    loading="eager"
                />
                )}
            </div>

            <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-4 pt-4 md:grid-cols-[auto_minmax(0,1fr)_auto]">
                <Avatar className="md:-mt-8 size-12 shrink-0 md:size-20">
                    <AvatarImage src={avatar} alt={`c/${name}'s Avatar`} />
                    <AvatarFallback>
                        <DefaultCommunityAvatar className="size-8 md:size-12" />
                    </AvatarFallback>
                </Avatar>

                <CardTitle className="min-w-0 wrap-break-word text-lg font-semibold text-text1 md:text-3xl">
                    c/{name}
                </CardTitle>

                {session && <div className="col-span-2 flex flex-wrap justify-center gap-2 md:col-span-1 md:justify-self-end">
                    <Link href={`/c/${name}/submit`} className={buttonVariants({variant: "bordered"})}>
                        <Plus /> Create Post
                    </Link>
                    {!isCreator && <JoinToggle carrierId={carrierId} carrierName={name}/>}
                </div>}
            </div>
        </CardHeader>
    </Card>
    );
}
