import SiteHeader from "@/components/SiteHeader";
import SpecimenView from "./SpecimenView";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SpecimenPage({ params }: Props) {
  const { id: rawId } = await params;
  const id = parseInt(rawId);
  if (isNaN(id) || id < 0 || id > 9999) {
    return <div className="p-8 font-mono text-muted">Invalid specimen ID.</div>;
  }
  return (
    <div className="min-h-screen bg-paper">
      <SiteHeader />
      <SpecimenView id={id} />
    </div>
  );
}