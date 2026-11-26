import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COMPANY_GUIDES } from "@/data/lessons";
import { SectionHeader } from "@/components/EditorialPrimitives";

export default function CompaniesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-10 px-5 py-10 sm:px-10">
      <SectionHeader
        eyebrow={`Interview Prep · Company Guides (${COMPANY_GUIDES.length} Companies)`}
        title="Company System Design Preparation Guides"
        description="Topic priorities, evaluation criteria, and community-reported practice prompts across major engineering organizations."
      />

      <div className="divide-y divide-[#292929]">
        {COMPANY_GUIDES.map((c) => (
          <div
            key={c.slug}
            className="flex flex-col justify-between gap-4 py-6 first:pt-1 sm:flex-row sm:items-start"
          >
            <div className="max-w-2xl space-y-1.5">
              <p className="text-[13px] text-[#737373]">
                {c.targetLevels} · {c.communityReportedPrompts.length} practice prompts
              </p>
              <h2 className="text-[20px] font-medium text-[#F5F3EE]">
                <Link href={`/companies/${c.slug}`} className="hover:text-[#F97316]">
                  {c.name}
                </Link>
              </h2>
              <p className="text-[15px] leading-[24px] text-[#A3A3A3]">{c.overview}</p>
            </div>
            <Link
              href={`/companies/${c.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-[#F97316] hover:text-[#FB923C] sm:mt-6"
            >
              <span>Open guide</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}
