import clsx from "clsx";

const Card = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={clsx(
        "bg-white flex flex-col gap-10 flex-1 rounded-2xl border border-Neutrals100 p-5",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default Card;
