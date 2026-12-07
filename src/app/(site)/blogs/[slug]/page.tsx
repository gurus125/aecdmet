import Link from "next/link";
import { Markdown } from "@/components/site/Markdown";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CurtainReveal, Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { NewsCard, readingTime } from "@/components/site/Cards";
import { ShareButtons } from "@/components/site/ShareButtons";
import { newsCategoryLabel } from "@/lib/categories";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { img } from "@/lib/img";

type P = { params: Promise<{ slug: string }> };

const load = (slug: string) => prisma.newsPost.findFirst({ where: { slug, published: true } }).catch(() => null);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const n = await load((await params).slug);
  return n ? { title: n.title, description: n.excerpt || undefined, openGraph: n.image ? { images: [n.image] } : undefined } : {};
}

export default async function BlogPost({ params }: P) {
  const n = await load((await params).slug);
  if (!n) notFound();
  const more = await prisma.newsPost.findMany({ where: { published: true, NOT: { id: n.id } }, orderBy: [{ date: { sort: "desc", nulls: "last" } }], take: 3 }).catch(() => []);

  return (
    <>
      <PageHero
        eyebrow={newsCategoryLabel(n.category)}
        title={n.title}
        subtitle={[n.author && `By ${n.author}`, n.date && formatDate(n.date), readingTime(n.body) && `${readingTime(n.body)} min read`].filter(Boolean).join(" · ") || undefined}
        crumbs={[{ href: "/blogs", label: "Blogs" }, { label: "Post" }]}
        art="/art/document.svg"
      />
      <article className="py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-5">
          {n.image && (
            <CurtainReveal className="mb-12 aspect-[3/2] shadow-lift rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(n.image, 1200)} alt={n.title} className="h-full w-full object-cover" />
            </CurtainReveal>
          )}
          {n.excerpt && (
            <Reveal>
              <p className="mb-8 font-quote text-2xl leading-relaxed text-ink">{n.excerpt}</p>
            </Reveal>
          )}
          <Reveal className="text-[17px] leading-relaxed text-ink">
            <Markdown source={n.body} />
          </Reveal>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
            <Link href="/blogs" className="link-arrow">
              <ArrowLeft size={14} /> All blogs
            </Link>
            <ShareButtons title={n.title} />
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="bg-paper py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="More blogs" title="Keep reading" />
            <Stagger className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
              {more.map((m, i) => (
                <StaggerItem key={m.id}>
                  <NewsCard n={m} i={i} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
    </>
  );
}
