import Button, { buttonVariants } from "@/src/components/ui/button";
import { DialogClose, DialogFooter } from "@/src/components/ui/dialog";
import Link from "next/link";
import { MouseEvent } from "react";

type Props = {
    name: string;
    isCancelable: boolean;
    isSaveable: boolean;
    isNextDisabled: boolean;
    isStageFour: boolean;
    isStageThree: boolean
    onNext: () => void;
    onSave?: () => void;
    onBack: () => void;
    onClose: (event: MouseEvent<HTMLButtonElement>) => void;
    onCreate: () => void;
}

export function CommunityCreateDialogFooter({
    name,
    isCancelable,
    isSaveable,
    isNextDisabled, 
    isStageFour,
    isStageThree,
    onNext, 
    onSave,
    onCreate,
    onBack, 
    onClose,
}: Props) {
    return (
        <DialogFooter className="flex-row justify-end">
            {(isCancelable && !isStageFour) && (
                <DialogClose asChild>
                    <Button
                        variant="destructive"
                        size="lg"
                        onClick={onClose}
                    >
                        Cancel
                    </Button>
                </DialogClose>
        )}

            {(!isCancelable && !isStageFour) && (
            <Button
                variant="secondary"
                size="lg"
                onClick={onBack}
            >
                Back
            </Button>
        )}
            {(isSaveable && !isStageFour) && <Button
                variant="primary"
                size="lg"
                onClick={onSave}
            >
                Save
            </Button>}
            {(!isSaveable && !isStageFour) && <Button
                variant="primary"
                size="lg"
                disabled={ isNextDisabled }
                onClick={isStageThree ? onCreate : onNext}
            >
                Next
            </Button>}
            {isStageFour && (<DialogClose asChild>
        <Link
            href={`/c/${name}`}
            className={buttonVariants({ variant: "bordered", size: "lg" })}
        >
            Go to Community Page
        </Link>
    </DialogClose>)}
        </DialogFooter>
    );
}
