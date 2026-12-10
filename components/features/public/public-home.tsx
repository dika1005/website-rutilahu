import { PublicDistrictSection } from "@/components/features/public/home/public-district-section";
import { PublicHomeHero } from "@/components/features/public/home/public-home-hero";
import { PublicHomeNavigation } from "@/components/features/public/home/public-home-navigation";
import { PublicProgramSections } from "@/components/features/public/home/public-program-sections";
import { PublicStatisticsSection } from "@/components/features/public/home/public-statistics-section";

export function PublicHome() {
  return <div className="flex flex-col gap-10 sm:gap-14 lg:gap-16">
    <PublicHomeHero />
    <PublicHomeNavigation />
    <PublicStatisticsSection />
    <PublicDistrictSection />
    <PublicProgramSections />
  </div>;
}
