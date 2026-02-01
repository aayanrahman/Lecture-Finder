"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Compass, Shuffle, Target, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/surprise", label: "Surprise", icon: Shuffle },
  { href: "/targets", label: "Goals", icon: Target },
  { href: "/profile", label: "Profile", icon: User },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-4 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon
                className={cn("h-5 w-5", isActive && "stroke-[2.5]")}
              />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
