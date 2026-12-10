import { PublicDistrictSection } from "@/components/features/public/home/public-district-section";
import { PublicHomeHero } from "@/components/features/public/home/public-home-hero";
import { PublicProgramTeaser } from "@/components/features/public/home/public-program-teaser";
import { PublicStatisticsSection } from "@/components/features/public/home/public-statistics-section";

export function PublicHome() {
  return <div className="flex flex-col gap-10 sm:gap-14 lg:gap-16">
    <PublicHomeHero />
    <PublicStatisticsSection />
    <PublicDistrictSection />
    <PublicProgramTeaser />
  </div>;
}
