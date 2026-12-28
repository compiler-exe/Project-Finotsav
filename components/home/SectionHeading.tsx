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
      className="font-heading text-[34px] font-extrabold zoomed:text-[14vw] enlarged:text-[8.4vw] text-pink md:text-[56px]"
    >
      <GlitchText>{children}</GlitchText>
    </Heading>
  );
}
