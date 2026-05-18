import { Dictionary } from "@/components/dictionary";
import { getDictionaryEntries } from "@/data/dictionary";

export default function Home() {
  const dictionaryEntries = getDictionaryEntries();

  return <Dictionary entries={dictionaryEntries} />;
}
