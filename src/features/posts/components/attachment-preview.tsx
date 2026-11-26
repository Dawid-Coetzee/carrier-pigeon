import { useEffect, useState } from "react";

export default function AttachmentPreview({ file }: { file: File }) {
    const [previewUrl, setPreviewUrl] = useState<string>();

    useEffect(() =>  {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file])

    if (!previewUrl) return null;

    return (
        <div className="aspect-video w-full overflow-hidden rounded-sm bg-black">
            {file.type.startsWith("image/") ? (
                <img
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