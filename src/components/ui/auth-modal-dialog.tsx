"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/src/components/ui/dialog";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

interface AuthModalDialogProps {
    title: string;
    description: string;
    children: ReactNode;
}

export default function AuthModalDialog({
    title,
    description,
    children,
}: AuthModalDialogProps) {
    const router = useRouter();

    return (
        <Dialog
            open
            onOpenChange={(isOpen) => {
                if (!isOpen) router.back();
            }}
        >
            <DialogContent className="max-w-lg border-0 [background:transparent] p-0 shadow-none ring-0 rounded-input-rounding">
                <DialogTitle className="sr-only">{title}</DialogTitle>
                <DialogDescription className="sr-only">
                    {description}
                </DialogDescription>
                {children}
            </DialogContent>
        </Dialog>
    );
}
