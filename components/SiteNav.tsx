import CardNav from "@/components/CardNav/CardNav"

// Navbar guardado para mostrarlo cuando el usuario haga el primer scroll.
const items = [
  {
    label: "Lorem",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    links: [
      { label: "Ipsum", href: "#" },
      { label: "Dolor", href: "#" },
    ],
  },
  {
    label: "Ipsum",
    description: "Sed do eiusmod tempor incididunt ut labore et dolore.",
    links: [
      { label: "Magna", href: "#" },
      { label: "Aliqua", href: "#" },
    ],
  },
  {
    label: "Dolor",
    description: "Ut enim ad minim veniam, quis nostrud exercitation.",
    links: [
      { label: "Ullamco", href: "#" },
      { label: "Laboris", href: "#" },
    ],
  },
]

export default function SiteNav() {
  return (
    <CardNav
      logo={<span className="text-lg font-semibold">Haul</span>}
      logoAlt="Haul"
      logoHref="/"
      items={items}
      cta={{ label: "Lorem ipsum", href: "#" }}
      cardEffect="rise"
      openOn="click"
    />
  )
}
