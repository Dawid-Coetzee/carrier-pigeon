"use client";

import { buttons } from "../../constants";
import { useCarrierMembership } from "@/src/components/ui/carrier-membership-provider";

interface props {
    name: string;
    description: string;
    created: string;
    category: string;
}

export default function CommunityPageAbout({
    name,
    description,
    created,
    category,
}: props) {
    const categoryIcon = buttons.find((button) => button.name === category)?.icon;

    const { memberCount } = useCarrierMembership();

    return (
        <div className="flex flex-col border-2 rounded-md bg-about gap-4 py-4 px-2 break-all">
            <div className="flex flex-col items-start justify-center gap-2">
            <span>
                <p className="text-md">c/{name}</p>
                <p className="text-md text-text2">{description}</p>
            </span>
                <span className="text-sm text-text2">🎂 Created {created}</span>
                <span className="text-sm text-text2">{categoryIcon} {category}</span>
            </div>
            <span className="flex flex-col items-center justify-center">
                <p className="text-lg">{memberCount}</p>
                <p className="text-md text-text2">Pigeons</p>
            </span>
        </div>
    );
}