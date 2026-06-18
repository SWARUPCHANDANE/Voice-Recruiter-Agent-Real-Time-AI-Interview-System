"use client";

import { SidebarOptions } from "@/app/services/Constants";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppSidebar() {

    const path = usePathname();
    console.log(path);

  return (
    <Sidebar>
      <SidebarHeader className="flex flex-col items-center mt-5 gap-4">
        <Image
          src="/logo.png"
          alt="logo"
          width={200}
          height={100}
          className="w-[100px]"
          priority
        />
        <Button className="w-full">
          <Plus className="mr-2" />
          Create New Interview
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {SidebarOptions.map((option, index) => (
              <SidebarMenuItem key={index} className='p-1'>
                <SidebarMenuButton asChild className={`p-5 ${path == option.path && 'bg-blue-100'}`} >
                  <Link href={option.path} className="flex items-center gap-2">
                    <option.icon className={` ${path == option.path && 'text-primary'}`}/>
                    <span className={`text-[16px] font-medium ${path == option.path && 'text-primary'}`}>{option.name}</span>
                  </Link>
                </SidebarMenuButton>  
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter />
    </Sidebar>
  );
}

export default AppSidebar;