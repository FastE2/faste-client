'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { IMenuItem } from '@/configs/sidebar-items';

export function NavMainSeller({ items }: { items: IMenuItem[] }) {
  const pathname = usePathname();
  const { t } = useTranslation();

  const matchesUrl = (url?: string) =>
    Boolean(url && (pathname === url || pathname?.endsWith(url)));

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => {
          const isParentActive =
            matchesUrl(item.url) ||
            Boolean(item.items?.some((subItem) => matchesUrl(subItem.url)));

          if (!item.items || item.items.length === 0) {
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={t(item.title)}
                  className={
                    isParentActive
                      ? 'text-blue-500 bg-blue-50 hover:text-blue-500 hover:bg-blue-50 font-medium'
                      : ''
                  }
                >
                  <Link href={item.url || '#'}>
                    {item.icon && (
                      <Icon
                        icon={item.icon}
                        width="18"
                        height="18"
                        className="shrink-0"
                      />
                    )}
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                      {t(item.title)}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={isParentActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={t(item.title)}
                    className={
                      isParentActive
                        ? 'text-blue-500 hover:!text-blue-500 hover:!bg-transparent'
                        : ''
                    }
                  >
                    {item.icon && (
                      <Icon
                        icon={item.icon}
                        width="18"
                        height="18"
                        className="shrink-0"
                      />
                    )}
                    <span className="truncate group-data-[collapsible=icon]:hidden">
                      {t(item.title)}
                    </span>
                    <ChevronRight className="ml-auto shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                  <SidebarMenuSub>
                    {item.items.map((subItem) => {
                      const isActive = matchesUrl(subItem.url);
                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            className={
                              isActive
                                ? 'text-blue-500 bg-blue-100 hover:text-blue-500 hover:bg-blue-100 font-medium'
                                : ''
                            }
                          >
                            <Link href={subItem.url!}>
                              <span className="truncate">
                                {t(subItem.title)}
                              </span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
