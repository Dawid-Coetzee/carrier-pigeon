"use client";

import { Field, FieldError } from "@/src/components/ui/field";
import { Controller } from "react-hook-form";
import { Textarea } from "@/src/components/ui/textarea";
import UsePostForm from "../../hooks/use-post-form";
import { MAX_ATTACHMENTS, MAX_TITLE_LENGTH } from "../../constants";
import { cn } from "@/src/lib/utils";
import { Dropzone, DropzoneButton } from "@/src/components/ui/dropzone";
import Button from "@/src/components/ui/button";
import Trash from "@/src/components/icons/trash";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/src/components/ui/carousel"
import AttachmentPreview from "./attachment-preview";
import { ComponentProps, useCallback, useRef } from "react";
import { EditorField } from "./editor-field";
import { useIsMobile } from "@/src/hooks/use-mobile";


interface CreatePostContentProps {
    className?: string
    carrierId?: string;
    carrierName?: string;
}

type CarouselApi = Parameters<
    NonNullable<ComponentProps<typeof Carousel>["setApi"]>
>[0];


export default function CreatePostContent({ 
    className,
    carrierId,
    carrierName,
    }: CreatePostContentProps) {
    const { form, onSubmit, editorResetKey } = UsePostForm(carrierId, carrierName);
    const carouselApi = useRef<CarouselApi | null>(null);
    const hasCommunity = Boolean(carrierId);

    const captureCarouselApi = useCallback((api: CarouselApi) => {
        carouselApi.current = api;
    }, [])
    const isMobile = useIsMobile();

    return (
        <>
            {!hasCommunity && (
                <p role="status" className="text-lg text-destructive">
                    Select a community above before writing a post.
                </p>
            )}
            <form 
                className={cn("flex flex-col items-start justify-evenly gap-5", className)}
                onSubmit={form.handleSubmit(onSubmit)}
            >
                <Controller
                    name="title"
                    control={form.control}
                    render={({ field, fieldState }) => {
                        const isAtMax = (field.value ?? "").length >= MAX_TITLE_LENGTH;

                        return (
                            <Field data-invalid={fieldState.invalid}>
                                <Textarea
                                    {...field}
                                    id="post-title"
                                    label="Title"
                                    required
                                    aria-invalid={fieldState.invalid}
                                    className={cn(
                                            "border-2",
                                            !hasCommunity && "has-[textarea:disabled]:cursor-not-allowed"
                                        )}
                                    maxLength={MAX_TITLE_LENGTH}
                                    disabled={!hasCommunity}
                                />
                                <div
                                    className={cn(
                                        "flex flex-row-reverse gap-2 justify-between",
                                        "px-4"
                                    )}>
                                    {(fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )) || (isAtMax && <FieldError errors={[{message: `Maximum length of ${MAX_TITLE_LENGTH} characters reached.`}]} />)}
                                </div>
                            </Field>
                        )
                    }}
                />

                <Controller
                    name="attachments"
                    control={form.control}
                    render={({field, fieldState}) => {
                        let currentFiles = field.value ?? [];
                        const hasFiles = currentFiles.length > 0;
                        const videos = currentFiles.filter((file) => file.type.startsWith("video/"));
                        
                        return (
                            <Field data-invalid={fieldState.invalid}>
                                <Dropzone 
                                    multiple={true}
                                    src={currentFiles}
                                    maxFiles={MAX_ATTACHMENTS}
                                    disabled={!hasCommunity}
                                    accept={{
                                        "image/jpeg": [".jpg", ".jpeg"],
                                        "image/png": [".png"],
                                        "image/webp": [".webp"],
                                        "image/gif": [".gif"],
                                        "image/svg+xml": [".svg"],
                                        "video/mp4": [".mp4"],
                                        "video/quicktime": [".mov"],
                                        "video/ogg": [".ogv", ".ogg"],
                                        "video/webm": [".webm"],
                                    }}
                                    onDrop={(acceptedFiles) => {
                                        const nextFiles = [...currentFiles, ...acceptedFiles];

                                        if (videos.length > 1 || (videos.length > 0 && nextFiles.length > 1)) {
                                            form.setError("attachments", {
                                                message: "Add up to 4 images, or 1 video by itself.",
                                            });
                                            return;
                                        }

                                        if (nextFiles.length > MAX_ATTACHMENTS) {
                                            form.setError("attachments", {
                                                message: `You can attach up to ${MAX_ATTACHMENTS} files.`
                                            });
                                            return;
                                        }

                                        field.onChange(nextFiles);
                                        form.clearErrors("attachments");
                                    }}
                                    onError={(error) => {
                                        form.setError("attachments", {message: error.message});
                                    }}
                                >
                                    <div className={cn("border-2 rounded-md border-dashed flex justify-center items-center min-h-40 relative w-full h-full", hasFiles && "border-solid border-3 border-gray-400")}>
                                        <div className={cn("w-full flex justify-center", hasFiles && "justify-between absolute top-0 p-6 z-10", videos.length > 0 && "justify-end")}>   
                                            {videos.length === 0 && <DropzoneButton className={cn((isMobile && hasFiles) && "absolute top-2 left-1")} variant={hasFiles ? "primary" : "bordered"} text={hasFiles ? "Add" :"Add images or videos."} size={"sm"} isMobile={isMobile} isCustom={!hasFiles}/>}
                                            {hasFiles && <Button
                                                isIcon={true}
                                                size={"sm"}
                                                variant={"destructive"}
                                                type="button"
                                                className="absolute top-2 right-1"
                                                onClick={(event) => {
                                                    event.stopPropagation()
                                                    
                                                    if (videos.length > 0) {
                                                        currentFiles = [];
                                                    }

                                                    const currentIndex = carouselApi.current?.selectedScrollSnap();
                                                    if (currentIndex === undefined) return;

                                                    field.onChange(
                                                        currentFiles.filter((_, index) => index !== currentIndex)
                                                    );
                                                    form.clearErrors("attachments");
                                                }}
                                            >
                                                <Trash/>
                                            </Button>}
                                        </div> 
                                        {hasFiles && (
                                            <Carousel className="w-full" setApi={captureCarouselApi}>
                                                <CarouselContent>
                                                    {currentFiles.map((file, index) => (
                                                    

                                                    <CarouselItem key={index}>
                                                        <AttachmentPreview file={file}/>
                                                    </CarouselItem>
                                                    ))}
                                                </CarouselContent>
                                                {videos.length === 0 && <>
                                                <CarouselPrevious className="left-2 z-10"/>
                                                <CarouselNext className="right-2 z-10"/></>}
                                                </Carousel>
                                        )}
                                    </div>
                                </Dropzone>
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                    )
                    }}
                />

                <Controller
                    name="body"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        hasCommunity ? <EditorField 
                            key={editorResetKey}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            aria-invalid={fieldState.invalid}
                        /> : <div className="min-h-12 w-full rounded-input-rounding border-2 p-4 text-sm text-muted-foreground bg-page-button-active hover:bg-input-hover hover:cursor-not-allowed">
                                Select a community to write a post.
                            </div>
                    )}
                />

                <Button
                    variant={"primary"}
                    size={"md"}
                    className="self-end"
                    type="submit"
                >
                    Post
                </Button>
                
            </form>
        </>
    );
}


