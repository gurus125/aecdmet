import { FileText, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { MediaUploader, CopyUrl } from "@/components/admin/MediaLibrary";
import { deleteMedia } from "@/app/admin/actions";
import { prisma } from "@/lib/db";

function size(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`;
}

export default async function Media() {
  const files = await prisma.mediaFile.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Media library" description="Every uploaded photo, video and document. Copy a file's URL to use it anywhere on the site." />
      <MediaUploader />
      {files.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <Card key={f.id} className="!p-0 overflow-hidden">
              <div className="flex aspect-[4/3] items-center justify-center bg-slate-100">
                {f.mime.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : f.mime.startsWith("video/") ? (
                  <video src={f.url} muted preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <FileText size={32} className="text-slate-400" />
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm text-slate-900" title={f.name}>
                  {f.name}
                </p>
                <p className="text-xs text-slate-500">{size(f.size)}</p>
                <div className="mt-2 flex items-center justify-between">
                  <CopyUrl url={f.url} />
                  <ConfirmButton
                    title="Delete file"
                    confirm="Delete this file? Anything using it on the site will lose the image."
                    action={deleteMedia.bind(null, f.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </ConfirmButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <p className="py-8 text-center text-slate-500">No files uploaded yet.</p>
        </Card>
      )}
    </>
  );
}
