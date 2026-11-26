import { useSkeletonContext } from "@/contexts/SkeletonContext";
import clsx from "clsx";
import React from "react";
import { SkeletonBlock } from "./SkeletonBlock";

/**
 * Polymorphic component type
 */

type AsProp<E extends React.ElementType> = {
  as?: E;
};

type PropsToOmit<E extends React.ElementType, P> = keyof (AsProp<E> & P);

export type SkeletonSlotRadius = "none" | "sm" | "md" | "lg" | "full";

type SkeletonSlotOwnProps = {
  children?: React.ReactNode;
  skeletonClassName?: string;
  skeletonAs?: React.ElementType;
  radius?: SkeletonSlotRadius;
};

export type SkeletonSlotProps<E extends React.ElementType = "div"> =
  SkeletonSlotOwnProps &
    AsProp<E> &
    Omit<
      React.ComponentPropsWithoutRef<E>,
      PropsToOmit<E, SkeletonSlotOwnProps>
    >;

export function SkeletonSlot<E extends React.ElementType = "div">(
  props: SkeletonSlotProps<E>,
) {
  const { as, children, skeletonClassName, radius, skeletonAs, ...rest } =
    props;

  const isSkeleton = useSkeletonContext();

  const Component = as || "div";

  if (isSkeleton) {
    return (
      <Component {...rest}>
        <SkeletonBlock
          as={skeletonAs ?? "div"}
          className={clsx("w-full block", skeletonClassName ?? "h-4")}
          radius={radius}
        />
      </Component>
    );
  }

  return <Component {...rest}>{children}</Component>;
}

// type AsProp<E extends React.ElementType> = {
//   as?: E;
// };

// type PropsToOmit<E extends React.ElementType, P> = keyof (AsProp<E> & P);

// export type SkeletonSlotRadius = "none" | "sm" | "md" | "lg" | "full";
// export type SkeletonSlotProps<E extends React.ElementType> =
//   React.PropsWithChildren<
//     AsProp<E> & {
//       skeletonClassName?: string;
//       radius?: SkeletonSlotRadius;
//     }
//   > &
//     Omit<React.ComponentPropsWithoutRef<E>, PropsToOmit<E, object>>;

// export function SkeletonSlot<E extends React.ElementType = "div">(
//   props: SkeletonSlotProps<E>,
// ) {
//   const { as, children, skeletonClassName, radius, ...rest } = props;

//   const isSkeleton = useSkeletonContext();
//   const Component = as || "div";

//   if (isSkeleton) {
//     return (
//       <Component {...rest}>
//         <SkeletonBlock
//           className={clsx("w-full", skeletonClassName ?? "h-4")}
//           radius={radius}
//         />
//       </Component>
//     );
//   }

//   return <Component {...rest}>{children}</Component>;
// }

// import { useSkeletonContext } from "@/contexts/SkeletonContext";
// import { useIsClient } from "@/hooks/useIsClient";
// import React, {
//     ElementType,
//     PropsWithChildren,
//     useEffect,
//     useRef,
//     useState,
// } from "react";
// import { SkeletonBlock } from "./SkeletonBlock";

// type SkeletonSlotProps<E extends ElementType> = {
//   as?: E;
//   radius?: "none" | "sm" | "md" | "lg" | "full";
//   when?: boolean;
// } & Omit<React.ComponentPropsWithoutRef<E>, "children"> &
//   PropsWithChildren;

// export function SkeletonSlot<E extends ElementType = "div">({
//   as,
//   children,
//   radius,
//   when = true,
//   ...rest
// }: SkeletonSlotProps<E>) {
//   const { enabled } = useSkeletonContext();
//   const isClient = useIsClient();
//   const Component = as || "div";

//   const ref = useRef<HTMLElement>(null);
//   const [size, setSize] = useState<{
//     width: number;
//     height: number;
//   } | null>(null);

//   useEffect(() => {
//     if (!enabled || !isClient || !ref.current) return;

//     const rect = ref.current.getBoundingClientRect();
//     setSize({
//       width: rect.width,
//       height: rect.height,
//     });
//   }, [enabled, isClient]);

//   // 🚨 Server OR before hydration → render real content
//   if (!isClient || !enabled || !when || !size) {
//     return (
//       <Component ref={ref as any} {...rest}>
//         {children}
//       </Component>
//     );
//   }

//   // ✅ Client + skeleton enabled
//   return (
//     <Component {...rest}>
//       <SkeletonBlock width={size.width} height={size.height} radius={radius} />
//     </Component>
//   );
// }
