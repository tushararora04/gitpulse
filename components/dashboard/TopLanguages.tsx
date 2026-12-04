import { LanguageStat } from "@/lib/github/types";
import LanguageChart from "@/components/charts/LanguageChart";
import Card from "@/components/ui/Card";

interface TopLanguagesProps {
  languages: LanguageStat[];
}

export default function TopLanguages({ languages }: TopLanguagesProps) {
  return (
    <Card className="p-6">
      <h2 className="mb-1 text-base font-semibold text-[var(--text-primary)]">Top Languages</h2>
      <p className="mb-4 text-xs text-[var(--text-muted)]">
        Aggregated bytes across your largest repositories
      </p>
      <LanguageChart languages={languages} />
    </Card>
  );
}
