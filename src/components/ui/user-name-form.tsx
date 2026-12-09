"use client";

import { UsernameRequest, UsernameValidator } from "@/src/lib/username";
import { zodResolver } from "@hookform/resolvers/zod";
import { User } from "@prisma/client";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";
import { Input } from "./input";
import { Label } from "./label";
import Button from "./button";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Props = {
    user: Pick<User, "id" | "username">
}

export default function UserNameForm({ user }: Props) {
    const router = useRouter();

    const { handleSubmit, register, formState: {errors}} = useForm<UsernameRequest>({
        resolver: zodResolver(UsernameValidator),
        defaultValues: {
            name: user?.username || ""
        }
    });

    const {mutate: updateUsername, isPending} = useMutation({
        mutationFn: async ({name}: UsernameRequest) => {
            const payload: UsernameRequest = { name };

            const { data } = await axios.patch(`/api/username`, payload)
            return data;
        },
        onError: (error) => {
            if (error instanceof AxiosError &&
                error.response?.status === 401
            ) {
                toast.error(
                    "Login required", {
                    description: "You need to login to change your username."
                })
                return;
            } else if (error instanceof AxiosError &&
                error.response?.status === 409
            ) {
                toast.error(
                    "Username already exists", {
                    description: "Username already exists, choose another one."
                })
                return;
            }

            toast.error("There was an error.", {
                description: "Could not change username."
            })
        },
        onSuccess: () => {
            toast.success(
                "Your username has been changed."
            )
            router.refresh();
        }
    })

    return (
        <form onSubmit={handleSubmit((e) => updateUsername(e))} className="w-full p-4"> 
            <Card className="p-4 border-2">
                <CardHeader>
                    <CardTitle>
                        Your Username
                    </CardTitle>
                    <CardDescription>
                        Pray, good sir or madam, select a username with which you shall be well content.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <div className="relative grid gap-1">
                        <Label 
                            className="sr-only" 
                            htmlFor="name"
                        >
                            Username
                        </Label>
                        <Input 
                            prefix="p/" {...register("name")}
                            id="name"
                        />
                        {errors?.name && (
                            <p className="px-1 text-xs text-destructive">
                                {errors?.name.message}
                            </p>
                        )}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Button
                        variant={"primary"}
                        size="md"
                        isLoading={isPending}
                    >
                        Change Name
                    </Button>
                </CardFooter>
            </Card>
        </form>
    );
}
