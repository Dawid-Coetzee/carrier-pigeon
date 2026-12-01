"use client";

import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function PostCreatedToast() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const wasPostCreated = searchParams.get("posted") === "1";
    const router = useRouter();

    useEffect(() => {
        if (!wasPostCreated) return;

        toast.success("Post published!");
        router.replace(pathname, { scroll: false });
    }, [wasPostCreated, pathname, router]);
    return null;
}