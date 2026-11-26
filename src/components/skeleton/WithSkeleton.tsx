import { SkeletonProvider } from "@/contexts/SkeletonContext";

type WithSkeletonProps = {
  loading: boolean;
  children: React.ReactNode;
};
export function WithSkeleton({ loading, children }: WithSkeletonProps) {
  return <SkeletonProvider loading={loading}>{children}</SkeletonProvider>;
}
