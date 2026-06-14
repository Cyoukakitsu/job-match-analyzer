'use client';

import { Navbar, NavbarBrand, NavbarContent, NavbarItem, Link } from '@heroui/react';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: '🤖 分析岗位' },
  { href: '/history', label: '📋 历史记录' },
  { href: '/resume', label: '📄 我的简历' },
];

export default function AppNavbar() {
  const pathname = usePathname();

  return (
    <Navbar isBordered>
      <NavbarBrand>
        <p className="font-bold text-inherit">転職アシスタント</p>
      </NavbarBrand>
      <NavbarContent className="gap-4" justify="center">
        {links.map((link) => (
          <NavbarItem key={link.href} isActive={pathname === link.href}>
            <Link
              href={link.href}
              color={pathname === link.href ? 'primary' : 'foreground'}
            >
              {link.label}
            </Link>
          </NavbarItem>
        ))}
      </NavbarContent>
    </Navbar>
  );
}
