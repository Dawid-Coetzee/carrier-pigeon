"use client";

import ImageAttach from "@/src/components/icons/image-attach";
import Button from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import type { MouseEvent, ReactNode } from "react";
import { createContext, useContext } from "react";
import type { DropEvent, DropzoneOptions, FileRejection } from "react-dropzone";
import { useDropzone } from "react-dropzone";
import { useIsMobile } from "@/src/hooks/use-mobile"

type DropzoneContextType = {
    src?: File[];
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    accept?: DropzoneOptions["accept"];
    maxSize?: DropzoneOptions["maxSize"];
    minSize?: DropzoneOptions["minSize"];
    maxFiles?: DropzoneOptions["maxFiles"];
};

type DropzoneButtonProps = {
    variant?: "primary" | "bordered" | "secondary" | "destructive" | "selected" | "login" | "plain" | null | undefined;
    text?: string;
    size?: "sm" | "md" | "lg" | null | undefined;
    className?: string;
    isMobile: boolean;
    isCustom?: boolean; // allows the programmer to change if the icon shows with a custom boolean
}

const DropzoneContext = createContext<DropzoneContextType | undefined>(
    undefined
);

const useDropzoneContext = () => {
    const context = useContext(DropzoneContext);

    if (!context) {
    throw new Error("useDropzoneContext must be used within a Dropzone");
    }

    return context;
};

export type DropzoneProps = Omit<DropzoneOptions, "onDrop"> & {
    src?: File[];
    className?: string;
    onDrop?: (
    acceptedFiles: File[],
    fileRejections: FileRejection[],
    event: DropEvent
    ) => void;
    children?: ReactNode;
};

export const Dropzone = ({
    accept,
    maxFiles = 1,
    maxSize,
    minSize,
    onDrop,
    onError,
    disabled,
    className,
    src,
    children,
    ...props
}: DropzoneProps) => {
    const { getRootProps, getInputProps } = useDropzone({
    accept,
    maxFiles,
    maxSize,
    minSize,
    onError,
    disabled,
    onDrop: (acceptedFiles, fileRejections, event) => {
        if (fileRejections.length > 0) {
        const message = fileRejections.at(0)?.errors.at(0)?.message;
        onError?.(new Error(message));
        return;
        }

        onDrop?.(acceptedFiles, fileRejections, event);
    },
    ...props
    });

    const { onClick, ...rootProps } = getRootProps();

    return (
    <DropzoneContext.Provider
        key={JSON.stringify(src)}
        value={{ src, accept, maxSize, minSize, maxFiles, onClick }}
    >
        <div 
        {...rootProps}
        className={cn(
            rootProps.className,
            className,
            disabled && "cursor-not-allowed **:cursor-not-allowed!"
        )}
        >
        <input {...getInputProps()} disabled={disabled} />
        {children}
        </div>
    </DropzoneContext.Provider>
    );
};

export function  DropzoneButton({
    variant,
    text,
    size,
    className,
    isCustom
}: DropzoneButtonProps) {
    const { src, onClick } = useDropzoneContext();
    const hasFiles = ( src?.length ?? 0 ) > 0;
    const isMobile = useIsMobile()

    return (
        <Button 
            variant={variant || (hasFiles ? "bordered" : "secondary")} 
            size={size || "sm"} 
            type="button"
            onClick={onClick}
            className={className}
        >
            {(!isMobile || isCustom) && <ImageAttach className={cn("size-5", className)}/>}
            <span>{text || (hasFiles ? "Change" : "Add")}</span>
        </Button>
    )
}