import AuthModalDialog from "@/src/components/ui/auth-modal-dialog";
import SignUp from "@/src/components/ui/sign-up";

export default function page() {
    return (
        <AuthModalDialog
            title="Sign up"
            description="Create a Carrier Pigeon account."
        >
            <SignUp />
        </AuthModalDialog>
    );
}