import * as React from 'react';
import { NavLink, useLocation } from 'react-router';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible';
import { Icon } from '~/components/ui/icon';
import { Logo } from '~/components/ui/logo';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '~/components/ui/sidebar';

const ADMIN_PATH = '/admin';

type StrictChild =
  | { title: 'Systems'; path: '/systems'; icon: 'laptop_windows' }
  | { title: 'User Accounts'; path: '/users'; icon: 'person' }
  | { title: 'Admin Accounts'; path: '/admins'; icon: 'support_agent' }
  | { title: 'Fills'; path: '/fills'; icon: 'upload_file' };

interface Route {
  title: string;
  path: string;
  icon: string;
}

interface Provider extends Omit<Route, 'icon'> {
  children?: StrictChild[];
}

interface ProvidersRoot extends Route {
  children: Provider[];
}

const routes: Route[] = [
  {
    title: 'AP Customer Users',
    path: '/users',
    icon: 'person',
  },
  {
    title: 'AP Admin Users',
    path: '/admins',
    icon: 'support_agent',
  },
  {
    title: 'Symbols MetaData',
    path: '/symbols',
    icon: 'article',
  },
];

const providers: ProvidersRoot = {
  title: 'Execution Providers',
  path: '/execution-providers',
  icon: 'laptop_windows',
  children: [
    {
      title: 'Rithmic',
      path: '/rithmic',
      children: [
        {
          title: 'Systems',
          path: '/systems',
          icon: 'laptop_windows',
        },
        {
          title: 'Admin Accounts',
          path: '/admins',
          icon: 'support_agent',
        },
      ],
    },
  ],
};

const AdminSidebar: React.FC = () => {
  const { pathname } = useLocation();
  const { state, open, setOpen } = useSidebar();

  const sidebarRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, setOpen]);

  return (
    <Sidebar variant="sidebar" collapsible="icon" ref={sidebarRef}>
      <SidebarHeader>
        <SidebarTrigger />
        <Logo
          variant="white"
          orientation="horizontal"
          className="h-8 group-data-[collapsible=icon]:hidden"
        />
      </SidebarHeader>
      <SidebarSeparator className="mx-0" />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {routes.map((route) => (
                <SidebarMenuItem key={route.path}>
                  <SidebarMenuButton
                    tooltip={route.title}
                    isActive={pathname === `${ADMIN_PATH}${route.path}`}
                    asChild
                  >
                    <NavLink to={`${ADMIN_PATH}${route.path}`}>
                      <Icon name={route.icon} />
                      <span>{route.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <Collapsible className="group/collapsible">
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      isActive={pathname.includes(providers.path)}
                      onClick={() => {
                        if (state === 'collapsed') {
                          setOpen(true);
                        }
                      }}
                      tooltip={providers.title}
                    >
                      <Icon name={providers.icon} />
                      <span className="w-full">{providers.title}</span>
                      <Icon
                        name="keyboard_arrow_down"
                        className="group-data-[state=open]/menu-button:rotate-180"
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    {providers.children.map((provider, index) => (
                      <React.Fragment key={provider.path}>
                        <SidebarMenuSub>
                          <Collapsible>
                            <SidebarMenuSubItem>
                              <CollapsibleTrigger asChild>
                                <SidebarMenuSubButton>
                                  <span className="w-full">{provider.title}</span>
                                  <Icon
                                    name="keyboard_arrow_down"
                                    className="group-data-[state=open]/menu-sub-button:rotate-180"
                                  />
                                </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub>
                                  {provider.children?.map((child) => (
                                    <SidebarMenuSubItem key={child.path}>
                                      <SidebarMenuSubButton
                                        isActive={pathname.includes(
                                          `${provider.path}${child.path}`
                                        )}
                                        asChild
                                      >
                                        <NavLink
                                          to={`${ADMIN_PATH}${providers.path}${provider.path}${child.path}`}
                                        >
                                          <Icon name={child.icon} />
                                          {child.title}
                                        </NavLink>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuSubItem>
                          </Collapsible>
                        </SidebarMenuSub>
                        {index < providers.children.length - 1 && <SidebarSeparator />}
                      </React.Fragment>
                    ))}
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export { AdminSidebar };
