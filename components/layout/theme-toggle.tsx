"use client";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem } from "@/components/ui/dropdown-menu";
const themes = [{ value: "light", label: "Terang", icon: Sun }, { value: "dark", label: "Gelap", icon: Moon }, { value: "system", label: "Ikuti sistem", icon: Monitor }];
export function ThemeToggle() {
  const { setTheme } = useTheme();
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Ganti tema"><Sun aria-hidden className="dark:hidden" /><Moon aria-hidden className="hidden dark:block" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuGroup>{themes.map(({ value, label, icon: Icon }) => <DropdownMenuItem key={value} onClick={() => setTheme(value)}><Icon aria-hidden />{label}</DropdownMenuItem>)}</DropdownMenuGroup></DropdownMenuContent></DropdownMenu>;
}
