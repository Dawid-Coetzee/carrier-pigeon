"use client";

import { FocusEventHandler, useEffect, useRef } from "react";
import type EditorJS from "@editorjs/editorjs";
import { OutputData } from "@editorjs/editorjs";
import { cn } from "@/src/lib/utils";
import "@/src/styles/editor.css";
import { toast } from "sonner";

interface EditorFieldProps {
    value: OutputData;
    onChange: (value: OutputData) => void;
    onBlur: FocusEventHandler<HTMLDivElement>;
    "aria-invalid"?: boolean;
}

export function EditorField({
    value,
    onChange,
    onBlur,
    "aria-invalid": ariaInvalid,
}: EditorFieldProps) {
    const holderRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<EditorJS | null>(null);
    const initialValueRef = useRef(value);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        let cancelled = false;

        async function initializeEditor() {
            const EditorJS = (await import("@editorjs/editorjs")).default;
            const Header = (await import("@editorjs/header")).default;
            const Embed = (await import("@editorjs/embed")).default;
            const Table = (await import("@editorjs/table")).default;
            const List = (await import("@editorjs/list")).default;
            const Code = (await import("@editorjs/code")).default;
            const LinkTool = (await import("@editorjs/link")).default;
            const InlineCode = (await import("@editorjs/inline-code")).default;

            const holder = holderRef.current;
            if ( cancelled || !holder ) return;

            editorRef.current = new EditorJS({
                holder,
                inlineToolbar: true,
                placeholder: "Body Text (optional)",
                data: initialValueRef.current,
                tools: {
                    header: Header,
                    linkTool: {
                        class: LinkTool,
                        config: { endpoint: "/api/link" },
                    },
                    embed: Embed,
                    table: Table,
                    list: List,
                    code: Code,
                    inlineCode: InlineCode,
                },
                onChange: async (api) => {
                    let savedData;
                    try{
                        savedData = await api.saver.save();
                    } catch (error) {
                        console.error(`Failed to save Editor.js content: ${error}`)

                        if (!cancelled) {
                            toast.error("Your changes couldn't be saved. Please try editing again.");
                        }

                        return;
                    }

                    onChangeRef.current(savedData);
                }
            });       
        }

        

        void initializeEditor().catch((error: unknown) => {
            console.error("Failed to initialize Editor.js", error);

            if (!cancelled) {
                toast.error("The editor couldn't be loaded. Please refresh and try again.");
            }
        });

        return () => {
            cancelled = true;
            editorRef.current?.destroy();
            editorRef.current = null;
        };
    }, [])

    return (
        <div 
            className={cn(
                "bg-page-button-active hover:bg-input-hover",
                "font-sans text-text1 font-semibold", 
                "min-h-12 p-4 border-2 rounded-input-rounding w-full editor-field",
                "focus-within:outline-2 cursor-text",
            )}
            ref={holderRef} 
            onBlur={onBlur}
            aria-invalid={ariaInvalid}
        />
)}