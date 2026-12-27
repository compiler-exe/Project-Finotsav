import { contacts } from "@/content/home";

/** Floats over the tiers, then settles above the footer. */
export function ContactBar() {
  return (
    <div className="page-width pointer-events-none sticky bottom-4 z-10 mt-8 flex justify-center pb-16 md:bottom-6 md:mt-10 md:pb-20">
      {contacts
        .filter(({ role }) => role === "Sponsorship")
        .map(({ name, role, phone }) => (
          <div
            key={name}
            className="glass-bar pointer-events-auto flex w-full max-w-[460px] items-center justify-between gap-4 py-2 pr-2 pl-5 md:pl-6"
          >
            <p className="leading-tight font-bold">
              {name}
              <span className="block text-[15px] text-lilac">{role}</span>
            </p>
            <a
              href={`tel:${phone.replaceAll(" ", "")}`}
              className="bg-lime px-4 py-3.5 text-[17px] font-bold whitespace-nowrap text-ink transition-colors hover:bg-paper focus-visible:outline-offset-2 md:px-5 md:text-[19px]"
            >
              {phone}
            </a>
          </div>
        ))}
    </div>
  );
}
