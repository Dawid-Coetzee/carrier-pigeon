import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { postFormSchema } from "../schema";
import type { OutputData } from "@editorjs/editorjs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function usePostForm(carrierId?: string, carrierName?: string) {
    const emptyBody: OutputData = { blocks: [] };
    type PostFormValues = z.infer<typeof postFormSchema>;
    const router = useRouter();
    const [editorResetKey, setEditorResetKey] = useState(0);

    const form = useForm<PostFormValues>({
        resolver: zodResolver(postFormSchema),
        mode: "onTouched",
        defaultValues: {
            title: "",
            body: emptyBody,
            attachments: [],
        },
    })
    
    async function onSubmit(values: PostFormValues) {
        if (!carrierId) {
            toast.error("Please select a carrier to post to.")
            return;
        }

        const data = new FormData();
        data.set("carrierId", carrierId);
        data.set("title", values.title);
        data.set("body", JSON.stringify(values.body));

        for (const file of values.attachments ?? []) {
            data.append("attachments", file)
        }

        try {
            const response = await fetch("/api/carrier/post/create", {
                method: "POST",
                body: data,
            });

            const result: { id?: string; error?: string } = await response.json();

            if (!response.ok) {
                toast.error(result.error ?? "Could not publish the post.");
                return;
            }

            form.reset();
            setEditorResetKey((key) => key + 1);

            if (!carrierName) {
                toast.error("Could not redirect to the carrier.")
                return;
            }

            router.push(`/c/${encodeURIComponent(carrierName)}?posted=1`);
        } catch (error) {
            console.error("Could not submit post:", error);
            toast.error("Could not publish the post. Please try again.")
        }
    };

    return { form, onSubmit, editorResetKey }
}
