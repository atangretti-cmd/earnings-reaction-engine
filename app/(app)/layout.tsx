import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Footer } from "@/components/layout/Footer";

export default function AppSectionLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-hairline bg-status-warning/10 px-4 py-2 text-center text-[11px] font-medium text-status-warning sm:px-6 lg:px-8">
          Historical research tool — not a prediction engine or investment recommendation. All
          figures are computed from demonstration data.
        </div>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
