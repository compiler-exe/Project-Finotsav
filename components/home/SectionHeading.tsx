import { GlitchText } from "../GlitchText";

type SectionHeadingProps = {
  children: string;
  /** Use h1 when the section is the whole page. */
  as?: "h1" | "h2";
};

export function SectionHeading({
  children,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <Heading
      data-reveal="glitch"
      className="font-heading text-[34px] font-extrabold text-pink md:text-[56px]"
    >
      <GlitchText>{children}</GlitchText>
    </Heading>
  );
}
