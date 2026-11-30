import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { AuthGuard } from "@/components/session-provider"
import { ServerResourcesPanel } from "@/modules/diagnostics/components/server-resources-panel"

export const metadata: Metadata = { title: "Chẩn đoán hệ thống" }

export default function DiagnosticsPage() {
  return (
    <AuthGuard admin>
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <PageHeader
          title="Chẩn đoán hệ thống"
          description="Theo dõi tài nguyên của DealHay Backend và DealHay WSS."
        />
        <ServerResourcesPanel />
      </div>
    </AuthGuard>
  )
}
