import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { COMPANY_GUIDES } from "@/data/lessons";

export function generateStaticParams() {
  return COMPANY_GUIDES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = COMPANY_GUIDES.find((item) => item.slug === slug);
  if (!c) return { title: "Company Guide Not Found — SystemForge" };
  return { title: `${c.name} System Design Prep — SystemForge`, description: c.overview };
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = COMPANY_GUIDES.find((item) => item.slug === slug);
  if (!company) notFound();

  return (
    <main className="mx-auto w-full max-w-[780px] space-y-10 px-5 py-10 sm:px-10">
      <header className="space-y-4 border-b border-[#292929] pb-8">
        <Link
          href="/companies"
          className="inline-flex items-center gap-1.5 text-[14px] text-[#737373] hover:text-[#F5F3EE]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Company Packs</span>
        </Link>
        <p className="text-[14px] text-[#F97316]">{company.targetLevels}</p>
        <h1 className="text-[34px] font-semibold tracking-[-0.025em] text-[#F5F3EE]">
          {company.name} System Design Preparation
        </h1>
        <p className="text-[16px] leading-[27px] text-[#A3A3A3]">{company.overview}</p>
      </header>

      <section className="space-y-3 border-b border-[#292929] pb-8">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Core focus topics</h2>
        <div className="flex flex-wrap gap-2">
          {company.focusTopics.map((t) => (
            <span
              key={t}
              className="rounded-[4px] border border-[#292929] bg-[#141414] px-3 py-1 text-[14px] text-[#F5F3EE]"
            >
              {t}
            </span>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-b border-[#292929] pb-8">
        <div className="space-y-1">
          <h2 className="text-[22px] font-medium text-[#F5F3EE]">
            Community-reported practice prompts
          </h2>
          <p className="text-[14px] text-[#737373]">
            Note: Prompts below are community-reported study scenarios representative of public engineering blogs and interview discussions—not official proprietary company materials.
          </p>
        </div>
        <div className="divide-y divide-[#292929]">
          {company.communityReportedPrompts.map((p) => (
            <div key={p.title} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[16px] font-medium text-[#F5F3EE]">{p.title}</p>
                <p className="text-[14px] text-[#A3A3A3]">{p.focus}</p>
              </div>
              {p.linkedRoute && (
                <Link
                  href={p.linkedRoute}
                  className="inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-[#F97316] hover:text-[#FB923C]"
                >
                  <span>Study blueprint</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-b border-[#292929] pb-8">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Evaluation criteria</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[25px] text-[#A3A3A3]">
          {company.evaluationCriteria.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-[22px] font-medium text-[#F5F3EE]">Common follow-up questions</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-[25px] text-[#A3A3A3]">
          {company.commonFollowUps.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
