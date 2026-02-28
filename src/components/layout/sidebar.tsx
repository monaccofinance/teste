import Link from "next/link";

const items = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clientes", label: "Clientes" },
  { href: "/playbooks", label: "Playbooks" },
  { href: "/tarefas", label: "Tarefas" }
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r bg-white p-4">
      <h1 className="mb-6 text-xl font-bold">Monacco BPO</h1>
      <nav className="space-y-1">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="block rounded-md px-3 py-2 text-sm hover:bg-slate-100">
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
