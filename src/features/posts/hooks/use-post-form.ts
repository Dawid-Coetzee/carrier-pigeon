import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { communityPostSchema } from "../schema";

export default function UsePostForm() {
    const form = useForm<z.infer<typeof communityPostSchema>>({
        resolver: zodResolver(communityPostSchema),
        mode: "onTouched",
        defaultValues: {
            title: "",
            body: ""
        },
    })
    
    const onSubmit = (data: z.infer<typeof communityPostSchema>) => {
        console.log(data);
    };

    return { form, onSubmit  }
}
