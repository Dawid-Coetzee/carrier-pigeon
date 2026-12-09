import Image from "next/image";
import { useEffect, useState } from "react";

export default function AttachmentPreview({ file }: { file: File }) {
    const [previewUrl, setPreviewUrl] = useState<string>();

    useEffect(() =>  {
        const url = URL.createObjectURL(file);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file])

    if (!previewUrl) return null;

    return (
        <div className="aspect-video w-full overflow-hidden rounded-sm bg-black">
            {file.type.startsWith("image/") ? (
                <Image
                    src={previewUrl}
                    alt={file.name}
                    className="h-full w-full object-contain"
                />
            ) : (
                <video
                    src={previewUrl}
                    controls
                    playsInline
                    className="h-full w-full object-contain"
                />
            )}
        </div>
    );
}