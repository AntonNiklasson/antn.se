import { useEffect, useRef, useState } from "react";

const sentKey = "contact-form-sent-at";
const sentWindowMs = 5 * 60 * 1000;

const draftKey = "contact-form-draft";
const draftFields = ["name", "contact", "message"] as const;
const maxMessageLength = 1000;

const greetings = ["Hi Anton,", "Hey Anton,", "Hello Anton,", "Hi there, Anton,"];
const replyPhrases = ["You can reach me at", "Find me at", "Drop me a reply at", "My email is"];

export default function ContactForm() {
	const formRef = useRef<HTMLFormElement>(null);
	const messageRef = useRef<HTMLTextAreaElement>(null);
	const [greeting, setGreeting] = useState(greetings[0]);
	const [replyPhrase, setReplyPhrase] = useState(replyPhrases[0]);
	const [hasContent, setHasContent] = useState(false);
	const [messageLength, setMessageLength] = useState(0);

	const remainingChars = maxMessageLength - messageLength;
	const isOverLimit = remainingChars < 0;

	const resizeMessage = () => {
		const el = messageRef.current;
		if (!el) return;
		el.style.height = "auto";
		el.style.height = `${el.scrollHeight}px`;
	};

	const checkHasContent = () => {
		if (!formRef.current) return;
		const data = new FormData(formRef.current);
		setHasContent(draftFields.some((name) => String(data.get(name) ?? "").trim().length > 0));
		setMessageLength(String(data.get("message") ?? "").length);
	};

	useEffect(() => {
		try {
			const sentAt = Number(localStorage.getItem(sentKey));
			const elapsed = Date.now() - sentAt;
			if (sentAt > 0 && elapsed >= 0 && elapsed < sentWindowMs) {
				setStatus({ type: "success", message: "" });
			} else {
				localStorage.removeItem(sentKey);
			}
		} catch {
			// The form remains usable when storage is unavailable.
		}
		try {
			const draft = JSON.parse(localStorage.getItem(draftKey) || "null");
			if (draft && typeof draft === "object") {
				for (const name of draftFields) {
					const field = formRef.current?.elements.namedItem(name);
					if (
						(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
						typeof draft[name] === "string"
					) {
						field.value = field.maxLength > 0 ? draft[name].slice(0, field.maxLength) : draft[name];
					}
				}
			}
		} catch {
			// Drafts are optional when storage is unavailable or invalid.
		}
		setGreeting(greetings[Math.floor(Math.random() * greetings.length)]);
		setReplyPhrase(replyPhrases[Math.floor(Math.random() * replyPhrases.length)]);
		checkHasContent();
		resizeMessage();
	}, []);

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [status, setStatus] = useState<{
		type: "success" | "error" | null;
		message: string;
	}>({ type: null, message: "" });
	const showNotice = isOverLimit || status.type === "error";

	const saveDraft = () => {
		resizeMessage();
		if (!formRef.current) return;
		const data = new FormData(formRef.current);
		setHasContent(draftFields.some((name) => String(data.get(name) ?? "").trim().length > 0));
		setMessageLength(String(data.get("message") ?? "").length);
		const draft = Object.fromEntries(draftFields.map((name) => [name, data.get(name)]));
		try {
			localStorage.setItem(draftKey, JSON.stringify(draft));
		} catch {
			// Sending still works when browser storage is unavailable.
		}
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (isSubmitting || status.type === "success" || !hasContent || isOverLimit) return;
		const form = e.currentTarget;
		setIsSubmitting(true);
		setStatus({ type: null, message: "" });

		try {
			const formData = new FormData(form);
			const response = await fetch("/api/contact", {
				method: "POST",
				body: formData,
			});

			if (response.ok) {
				form.reset();
				setHasContent(false);
				setMessageLength(0);
				resizeMessage();
				try {
					localStorage.setItem(sentKey, String(Date.now()));
					localStorage.removeItem(draftKey);
				} catch {
					// Storage may be disabled by the browser.
				}
				setStatus({
					type: "success",
					message: "Message sent successfully! I'll get back to you soon.",
				});
			} else {
				const errorData = await response.json();
				throw new Error(errorData.message || "Failed to send message");
			}
		} catch {
			setStatus({
				type: "error",
				message: "Failed to send message. Please try again.",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	const inlineFieldClass =
		"font-handwritten w-full rounded-none border-0 border-b border-dashed border-border/50 bg-transparent px-0.5 py-0.5 text-xl text-foreground transition placeholder:text-subtle/70 focus:border-muted focus:outline-none";

	return (
		<form
			ref={formRef}
			onInput={saveDraft}
			onSubmit={handleSubmit}
			className="contact-paper overflow-hidden"
			aria-busy={isSubmitting}>
			{status.type === "success" && (
				<div role="status" className="space-y-3 px-6 py-12 sm:px-8">
					<p className="font-handwritten text-heading text-3xl">Thanks for the note!</p>
					<p className="text-muted text-sm leading-relaxed">
						Your message is on its way. I’ll get back to you soon.
					</p>
					<p className="font-handwritten text-muted pt-3 text-xl">Anton</p>
				</div>
			)}
			<div hidden={status.type === "success"} className="space-y-5 p-6 sm:space-y-6 sm:p-9">
				<p className="font-handwritten text-foreground text-xl">{greeting}</p>
				<div>
					<label htmlFor="message" className="sr-only">
						Message
					</label>
					<textarea
						ref={messageRef}
						id="message"
						name="message"
						required
						rows={4}
						placeholder="What’s on your mind?"
						className="font-handwritten contact-paper-lines text-foreground placeholder:text-subtle/70 block min-h-36 w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-xl focus:outline-none"
					/>
					<div
						aria-hidden={!isOverLimit}
						className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
							isOverLimit ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
						}`}>
						<div className="overflow-hidden">
							<p
								aria-live="polite"
								className="pt-1 text-right text-xs font-medium text-red-600 tabular-nums dark:text-red-400">
								{remainingChars}
							</p>
						</div>
					</div>
				</div>
				<div className="font-handwritten flex flex-col items-start gap-1 text-xl sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-2">
					<label htmlFor="contact" className="text-muted">
						{replyPhrase}
					</label>
					<input
						id="contact"
						name="contact"
						type="email"
						autoComplete="email"
						placeholder="you@example.com"
						required
						maxLength={100}
						className={`${inlineFieldClass} max-w-64 min-w-0 sm:flex-1 sm:basis-48`}
					/>
				</div>
				<div className="font-handwritten space-y-1 text-xl">
					<label htmlFor="name" className="text-muted block">
						All the best,
					</label>
					<input
						id="name"
						name="name"
						autoComplete="name"
						placeholder="Your name"
						required
						maxLength={100}
						className={`${inlineFieldClass} block max-w-52`}
					/>
				</div>
				<div className="hidden" aria-hidden="true">
					<label htmlFor="website">Website (leave blank)</label>
					<input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
				</div>
			</div>
			{status.type !== "success" && (
				<div className="flex min-h-12 flex-wrap items-center justify-end gap-3 px-6 pb-6 sm:px-9 sm:pb-7">
					<p
						role="status"
						aria-live="polite"
						aria-atomic="true"
						aria-hidden={!showNotice}
						className={`mr-auto text-xs text-red-600 transition-all duration-300 ease-out dark:text-red-400 ${
							showNotice ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"
						}`}>
						{status.type === "error" && !isOverLimit ? status.message : "Message is a bit too long."}
					</p>
					<button
						type="submit"
						disabled={isSubmitting || isOverLimit}
						tabIndex={hasContent ? 0 : -1}
						aria-hidden={!hasContent}
						className={`text-foreground border-border bg-background/80 hover:border-muted hover:bg-surface focus-visible:outline-border inline-flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-xs font-semibold transition-all duration-300 ease-out focus-visible:outline-1 focus-visible:outline-offset-2 disabled:opacity-40 ${
							isSubmitting ? "disabled:cursor-wait" : "disabled:cursor-not-allowed"
						} ${hasContent ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0"}`}>
						<span>{isSubmitting ? "Sending…" : "Send"}</span>
						<svg
							aria-hidden="true"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="h-3.5 w-3.5">
							<path d="M4 5l16 7-16 7 3-7-3-7z" />
							<path d="M7 12h6" />
						</svg>
					</button>
				</div>
			)}
		</form>
	);
}
