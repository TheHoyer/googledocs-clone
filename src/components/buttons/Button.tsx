interface ButtonProps {
  children: React.ReactNode;
  type: "filled" | "link";
  ripple?: "light" | "dark";
  color: string;
  onClick?: () => void;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  type,
  color,
  onClick,
  className,
}) => {
  const palette =
    color === "lightBlue"
      ? {
          filled:
            "bg-sky-500 hover:bg-sky-600 text-white focus-visible:ring-sky-300",
          link: "text-sky-600 hover:bg-sky-50 focus-visible:ring-sky-200",
        }
      : {
          filled:
            "bg-blue-600 hover:bg-blue-700 text-white focus-visible:ring-blue-300",
          link: "text-blue-600 hover:bg-blue-50 focus-visible:ring-blue-200",
        };

  const variantClass = type === "filled" ? palette.filled : palette.link;
  const spacingClass = type === "filled" ? "px-4 py-2" : "px-3 py-2";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${variantClass} ${spacingClass} rounded-md font-medium
      transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2
      ${className || ""}`}
    >
      {children}
    </button>
  );
};

export default Button;
