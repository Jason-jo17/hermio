// src/components/shared/Nav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "Overview", href: "/" },
  { name: "Research", href: "/research" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Validation", href: "/product-validation" },
  { name: "Compliance", href: "/compliance" },
  { name: "Settings", href: "/settings" },
];

export function Nav(): React.ReactElement {
  const pathname = usePathname();

  return (
    <nav className="flex gap-6">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`text-sm font-medium transition-colors hover:text-white ${
            pathname === item.href ? "text-white" : "text-gray-500"
          }`}
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
}
