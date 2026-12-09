import AuthModalDialog from "@/src/components/ui/auth-modal-dialog";
import SignIn from "@/src/components/ui/sign-in";

export default function page() {
    return (
        <AuthModalDialog
            title="Sign in"
            description="Sign in to your Carrier Pigeon account."
        >
            <SignIn />
        </AuthModalDialog>
    );
}