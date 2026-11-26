import { clsx } from "clsx";
import Image from "next/image";
import Tooltip from "./Tooltip";
import { SkeletonSlot } from "../skeleton/SkeletonSlot";

function MetricCard({
  title,
  value,
  iconSrc,
  size,
  iconBg = "bg-Neutrals100",
  cardClassName,
  titleClassName,
  desc,
  descClassName,
  valueClassName,
  percentage,
  children,
  tooltip,
}: {
  title?: string;
  tooltip?: string;
  value?: string | number;
  iconSrc?: string;
  size?: number;
  iconBg?: string;
  cardClassName?: string;
  titleClassName?: string;
  valueClassName?: string;
  desc?: string;
  descClassName?: string;
  percentage?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`bg-white flex-1 rounded-2xl border border-Neutrals100 p-5 ${cardClassName}`}
    >
      {/* icon */}
      {iconSrc && (
        <div
          className={`w-9 h-9 rounded-[5.333px] flex items-center justify-center ${iconBg}`}
        >
          <Image
            src={iconSrc}
            alt={title || "metric icon"}
            width={size ?? 24}
            height={size ?? 24}
          />
        </div>
      )}

      {/* title */}
      {title && (
        <SkeletonSlot
          as="p"
          skeletonAs="span"
          className={`text-sm text-Neutrals600 ${titleClassName}`}
        >
          {title}
        </SkeletonSlot>
      )}

      {/* value */}
      {value && (
        <Tooltip title={tooltip ? tooltip : undefined}>
          <SkeletonSlot
            as="p"
            // title={tooltip ? tooltip : undefined}
            skeletonAs="span"
            className={`mt-2 text-[26px] break-all font-bold text-Neutrals900 ${valueClassName}`}
            skeletonClassName={clsx("h-5", valueClassName)}
          >
            {percentage ? `${Number(value ?? 0)?.toFixed(1)}%` : value}
          </SkeletonSlot>
        </Tooltip>
      )}

      {/* description */}
      {desc && (
        <SkeletonSlot
          as="p"
          skeletonAs="span"
          className={`mt-2 text-[10px] text-Neutrals600 ${descClassName}`}
        >
          {desc}
        </SkeletonSlot>
      )}

      {/* Extra content */}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

export default MetricCard;
