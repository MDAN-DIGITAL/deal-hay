"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { HouseIcon, RefreshCwIcon, ShieldCheckIcon } from "lucide-react"
import { AuthGuard } from "@/components/session-provider"
import { SignOutButton } from "@/components/layout/sign-out-button"
import { WorkspaceHeader } from "@/components/layout/workspace-header"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { PageHeading } from "@/components/ui/page-heading"
import { Typography } from "@/components/ui/typography"
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { invalidateQueries } from "@/lib/query-cache"
import { AdminNavigation } from "@/modules/admin/components/admin-navigation"
import { adminSection } from "@/modules/admin/lib/admin-navigation"

export function AdminWorkspace({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const section = adminSection(pathname)

  return (
    <AuthGuard admin>
      {(user) => (
        <SidebarProvider>
          <Sidebar
            collapsible="icon"
            variant="inset"
            aria-label="Điều hướng quản trị"
          >
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    size="lg"
                    tooltip="Quản trị · Deal Hay"
                    render={<Link href="/admin" />}
                  >
                    <ShieldCheckIcon aria-hidden="true" />
                    <span className="grid gap-0.5">
                      <Typography as="span" variant="product">
                        DealHay
                      </Typography>
                      <Typography as="span" variant="metadata" tone="muted">
                        Kênh quản trị
                      </Typography>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarHeader>
            <SidebarSeparator />
            <AdminNavigation />
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Trang mua sắm (tab mới)"
                    render={
                      <Link
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <HouseIcon aria-hidden="true" />
                    <span>Trang mua sắm</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              <SidebarSeparator />
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    size="lg"
                    tooltip="Hồ sơ tài khoản (tab mới)"
                    render={
                      <Link
                        href="/profile"
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                  >
                    <UserAvatar name={user.full_name} src={user.avatar_url} />
                    <span className="grid min-w-0 gap-0.5">
                      <Typography
                        as="span"
                        variant="product"
                        className="truncate"
                      >
                        {user.full_name}
                      </Typography>
                      <Typography
                        as="span"
                        variant="metadata"
                        tone="muted"
                        className="truncate"
                      >
                        Quản trị viên
                      </Typography>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              <SignOutButton className="w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:text-[0px]" />
            </SidebarFooter>
            <SidebarRail />
          </Sidebar>
          <SidebarInset className="min-w-0">
            <WorkspaceHeader title="Quản trị hệ thống" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <PageHeading
                title={section.label}
                description={section.description}
                actions={
                  <Button variant="outline" onClick={invalidateQueries}>
                    <RefreshCwIcon aria-hidden="true" />
                    Làm mới
                  </Button>
                }
              />
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      )}
    </AuthGuard>
  )
}
