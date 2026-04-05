import { notFound } from "next/navigation";
import { getPostData } from "@/lib/store";
import { formatCompactDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPostData(slug);
  if (!data) return { title: "Tin tức — Nike Performance Store" };
  return {
    title: `${data.post.title} — Nike Performance Store`,
    description: data.post.excerpt ?? undefined,
  };
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPostData(slug);
  if (!data) notFound();

  return (
    <div className="container-shell grid gap-6 px-0 py-6 md:gap-8 md:py-10">
      <section className="grid gap-3 text-center">
        <span className="marketing-text">{formatCompactDate(data.post.publishedAt)}</span>
        <h1 className="section-title">{data.post.title}</h1>
      </section>

      <article className="panel content-shell p-5 md:p-8">
        <div className="content-body">
          {data.post.body ? (
            <div dangerouslySetInnerHTML={{ __html: data.post.body }} />
          ) : (
            <p>Bài viết này đang chờ nội dung chi tiết hơn từ source data.</p>
          )}
        </div>
      </article>
    </div>
  );
}
