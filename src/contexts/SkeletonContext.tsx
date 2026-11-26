import React, { createContext, useContext } from "react";

const SkeletonContext = createContext<boolean>(false);

export const SkeletonProvider: React.FC<{
  loading: boolean;
  children: React.ReactNode;
  delayMs?: number;
}> = ({ loading, children }) => {
  return (
    <SkeletonContext.Provider value={loading}>
      {children}
    </SkeletonContext.Provider>
  );
};

// interface SkeletonContextValue {
//   enabled: boolean;
// }

// const SkeletonContext = createContext<SkeletonContextValue>({
//   enabled: false,
// });

// interface SkeletonProviderProps {
//   loading: boolean;
//   delayMs?: number;
//   children: React.ReactNode;
// }

// export const SkeletonProvider: React.FC<SkeletonProviderProps> = ({
//   loading,
//   delayMs = 200,
//   children,
// }) => {
//   const isClient = useIsClient();
//   const [enabled, setEnabled] = useState(false);

//   useLayoutEffect(() => {
//     if (!isClient) return;

//     let timer: NodeJS.Timeout | undefined;

//     if (loading) {
//       timer = setTimeout(() => setEnabled(true), delayMs);
//     } else {
//       setEnabled(false);
//     }

//     return () => timer && clearTimeout(timer);
//   }, [loading, delayMs, isClient]);

//   return (
//     <SkeletonContext.Provider value={{ enabled: isClient && enabled }}>
//       {children}
//     </SkeletonContext.Provider>
//   );
// };

export const useSkeletonContext = () => {
  return useContext(SkeletonContext);
};
