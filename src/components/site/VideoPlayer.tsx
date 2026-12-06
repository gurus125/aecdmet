import { videoEmbedUrl } from "@/lib/utils";

export function VideoPlayer({ url, title }: { url: string; title: string }) {
  const embed = videoEmbedUrl(url);
  return (
    <div className="relative aspect-video overflow-hidden bg-navy shadow-lift rounded-2xl">
      {embed ? (
        <iframe title={title} src={embed} className="absolute inset-0 h-full w-full" allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
      ) : (
        <video src={url} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
