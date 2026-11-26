import React from "react";

type SkeletonBlockOwnProps = {
  className?: string;
  radius?: "none" | "sm" | "md" | "lg" | "full";
};

export type SkeletonBlockProps<E extends React.ElementType = "div"> =
  SkeletonBlockOwnProps & {
    as?: E;
  } & Omit<
      React.ComponentPropsWithoutRef<E>,
      keyof SkeletonBlockOwnProps | "as"
    >;

export function SkeletonBlock<E extends React.ElementType = "div">({
  as,
  className = "",
  radius = "md",
  ...rest
}: SkeletonBlockProps<E>) {
  const Component = as || "div";

  const radiusMap = {
    none: "",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  };

  return (
    <Component
      {...rest}
      className={`
        relative
        overflow-hidden
        bg-gray-200
        ${radiusMap[radius]}
        ${className}
      `}
    >
      <span className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-white/40 to-transparent" />
    </Component>
  );
}

// import React from "react";

// export interface SkeletonBlockProps {
//   className?: string;
//   radius?: "none" | "sm" | "md" | "lg" | "full";
// }

// export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
//   className = "",
//   radius = "md",
// }) => {
//   const radiusMap = {
//     none: "",
//     sm: "rounded-sm",
//     md: "rounded-md",
//     lg: "rounded-lg",
//     full: "rounded-full",
//   };

//   return (
//     <div
//       className={`
//         relative
//         overflow-hidden
//       bg-gray-200

//          ${radiusMap[radius]}
//         ${className}
//       `}
//     >
//       <div className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-white/40 to-transparent" />
//     </div>
//   );
// };
