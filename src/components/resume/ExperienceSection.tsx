import React from "react";
import type { Experience } from "../../content/config";
import ReactMarkdown from "react-markdown";

interface ExperienceSectionProps {
	experiences: Experience[];
}

function formatDate(time: { month: number; year: number }): string {
	return `${time.month.toString().padStart(2, "0")}.${time.year}`;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experiences }) => {
	return (
		<section>
			<header className="mb-8">
				<h2 className="text-foreground text-xl font-semibold">Experience</h2>
			</header>

			<div className="space-y-16">
				{experiences.map((exp, index) => {
					const formattedStart = formatDate(exp.time.from);
					const formattedEnd = exp.time.to ? formatDate(exp.time.to) : "";

					return (
						<article key={index} className="space-y-4">
							<header className="flex items-center gap-5">
								{exp.logo && (
									<div className="flex size-[34px] shrink-0 items-center justify-center rounded-lg bg-white p-1.5 ring-1 ring-black/15 dark:ring-black/5">
										<img
											src={`/logos/${exp.logo}`}
											alt=""
											width={22}
											height={22}
											loading="lazy"
											className="size-[22px] object-contain"
										/>
									</div>
								)}
								<div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
									<div className="flex flex-col">
										<h3 className="text-heading hover:text-foreground text-lg font-medium">
											{exp.organization}
										</h3>
										<h4 className="text-subtle text-sm">{exp.title}</h4>
									</div>
									<div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
										{exp.tags && exp.tags.length > 0 && (
											<div className="flex flex-wrap gap-2 sm:justify-end">
												{exp.tags.map((tag) => (
													<span
														key={tag}
														className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
														{tag}
													</span>
												))}
											</div>
										)}
										<div className="text-subtle text-xs font-bold">
											{formattedStart} – {formattedEnd}
										</div>
									</div>
								</div>
							</header>

							<div className="prose prose-sm dark:prose-invert text-foreground max-w-none">
								<ReactMarkdown>{exp.description}</ReactMarkdown>
								{exp.contributions && exp.contributions.length > 0 && (
									<ul>
										{exp.contributions.map((contribution, i) => (
											<li key={i}>{contribution}</li>
										))}
									</ul>
								)}
							</div>
						</article>
					);
				})}
			</div>
		</section>
	);
};
