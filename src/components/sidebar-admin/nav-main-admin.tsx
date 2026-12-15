'use client';

import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';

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
  useSidebar,
} from '@/components/ui/sidebar';
import { IMenuItem } from '@/configs/sidebar-items';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { usePathname } from 'next/navigation';

const isUrlActive = (pathname: string, url?: string) => {
  if (!url) return false;
  const normalizedPathname = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';
  return normalizedPathname === url || normalizedPathname.startsWith(`${url}/`);
};

function NavMenuGroup({
  item,
  pathname,
  collapsed,
}: {
  item: IMenuItem;
  pathname: string;
  collapsed: boolean;
}) {
  const isParentActive =
    isUrlActive(pathname, item.url) ||
    Boolean(item.items?.some((subItem) => isUrlActive(pathname, subItem.url)));

  const [isOpen, setIsOpen] = useState<boolean>(isParentActive);

  useEffect(() => {
    if (isParentActive) {
      setIsOpen(true);
    }
  }, [isParentActive]);

  if (!item.items || item.items.length === 0) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={item.title}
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
              {item.title}
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible
      asChild
      open={!collapsed && isOpen}
      onOpenChange={setIsOpen}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={item.title}
            className={`${
              isParentActive
                ? 'text-blue-500 hover:!text-blue-500 hover:!bg-transparent'
                : ''
            }`}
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
              {item.title}
            </span>
            <ChevronRight className="ml-auto shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
          <SidebarMenuSub>
            {item.items.map((subItem) => {
              const isActive = isUrlActive(pathname, subItem.url);
              return (
                <SidebarMenuSubItem key={subItem.title}>
                  <SidebarMenuSubButton
                    asChild
                    className={`${
                      isActive
                        ? 'text-blue-500 bg-blue-100 hover:text-blue-500 hover:bg-blue-100 font-medium'
                        : ''
                    }`}
                  >
                    <Link href={subItem.url!}>
                      <span className="truncate">{subItem.title}</span>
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
}

export function NavMainAdmin({ items }: { items: IMenuItem[] }) {
  const pathname = usePathname();
  const { state } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <NavMenuGroup
            key={item.title}
            item={item}
            pathname={pathname}
            collapsed={state === 'collapsed'}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
