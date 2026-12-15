import { twMerge } from "tailwind-merge";

const links = [
	{ label: "about", url: "/about" },
	{ label: "notes", url: "/notes" },
	{ label: "resume", url: "/resume" },
	{ label: "contact", url: "/contact" },
];

type Props = {
	currentPath: string;
};

export default function NavLinks({ currentPath }: Props) {
	return (
		<nav className="flex flex-wrap items-center gap-x-4 gap-y-1">
			{links.map((link) => {
				const active = currentPath === link.url || currentPath.startsWith(`${link.url}/`);

				return (
					<a
						key={link.url}
						href={link.url}
						className={twMerge(
							"text-sm font-semibold text-subtle transition hover:text-heading",
							active && "text-heading",
						)}>
						{link.label}
					</a>
				);
			})}
		</nav>
	);
}
