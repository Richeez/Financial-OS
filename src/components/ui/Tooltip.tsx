"use client";

import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { cloneElement, isValidElement, ReactElement, useState } from "react";

type TooltipProps = {
  title?: string;
  children: ReactElement;
};

const Tooltip = ({ title, children }: TooltipProps) => {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "top",
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({
        padding: 8,
      }),
      shift({
        padding: 8,
      }),
    ],
  });

  const hover = useHover(context, {
    move: false,
    delay: {
      open: 300,
      close: 100,
    },
  });

  const role = useRole(context, {
    role: "tooltip",
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    role,
  ]);

  if (!title || !isValidElement(children)) {
    return children;
  }

  // Prevent the browser's native tooltip from appearing.
  const child = cloneElement(
    children as ReactElement<Record<string, unknown>>,
    {
      title: undefined,
      ref: refs.setReference,
      ...getReferenceProps(),
    },
  );

  return (
    <>
      {child}

      {open && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          //   className="
          //     z-50
          //     rounded-md
          //     bg-gray-900
          //     px-3
          //     py-1.5
          //     text-xs
          //     leading-none
          //     font-medium
          //     text-white
          //     shadow-lg
          //     ring-1
          //     ring-black/10
          //   "
          className="
  z-30
  rounded-lg
  bg-gray-950
  px-3
  py-2
  text-xs
  font-medium
  leading-none
  text-white
  shadow-xl
  ring-1
  ring-white/10
"
        >
          {title}
        </div>
      )}
    </>
  );
};

export default Tooltip;
