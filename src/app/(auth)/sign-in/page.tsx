import SignIn from "@/src/components/ui/sign-in";
import { FC } from "react";

const page: FC = () => {
    return (   
        <div className="fixed inset-x-0 top-14 bottom-0 flex items-center justify-center overflow-y-auto p-4">
            <SignIn />
        </div>
    );
}

export default page