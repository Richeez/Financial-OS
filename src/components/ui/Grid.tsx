import clsx from "clsx";
import { ReactNode } from "react";

type GridProps = Readonly<{
  children: ReactNode;
  minWidth?: number;
  gapClassName?: string;
  className?: string;
}>;

export function Grid({
  children,
  minWidth = 200,
  gapClassName = "gap-5",
  className,
}: GridProps) {
  return (
    <div
      className={clsx("grid", gapClassName, className)}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(${minWidth}px, 1fr))`,
      }}
    >
      {children}
    </div>
  );
}
