import { Orbit } from "lucide-react";
import { BrandButton } from "../components/BrandButton";
import { EmptyState } from "../components/EmptyState";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <EmptyState
        icon={<Orbit size={26} />}
        title="Lost in the nebula"
        description="This page drifted out of orbit. Let's get you back to something beautiful."
        action={<BrandButton to="/">Return to the store</BrandButton>}
      />
    </div>
  );
}
