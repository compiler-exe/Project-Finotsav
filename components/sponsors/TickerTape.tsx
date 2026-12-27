import { sponsorBoard } from "@/content/sponsors";

/** A moving strip of the tiers. Decoration: the posters say the same. */
export function TickerTape() {
  return (
    <div
      aria-hidden
      className="overflow-hidden bg-wine py-3 text-[18px] font-bold whitespace-nowrap md:text-[22px]"
    >
      <div className="ticker flex w-max">
        {/* Two halves of the same length, so the loop has no seam. */}
        {["first", "second"].map((half) => (
          <div key={half} className="flex">
            {[...sponsorBoard, ...sponsorBoard, ...sponsorBoard].map(
              ({ name, price }, index) => (
                <span key={index} className="pr-10 md:pr-14">
                  {name} <span className="text-lime">▲ {price}</span>
                </span>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
