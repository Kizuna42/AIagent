import { Research } from "@/components/research";
import { searchEnabled } from "@/lib/search-config";

export default function Home() {
  return <Research webEnabled={searchEnabled} />;
}
