interface ButtonProps {
  children: React.ReactNode;
  rounded?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  ariaLabel?: string;
  title?: string;
}

const IconButton: React.FC<ButtonProps> = ({
  children,
  rounded = false,
  className,
  onClick,
  ariaLabel,
  title,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      className={`border border-transparent text-gray-600 bg-white/70
      hover:bg-gray-100 hover:text-gray-800 transition-all duration-150
      inline-flex items-center justify-center h-10 w-10 shadow-sm
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300
      ${rounded ? "rounded-full" : "rounded-lg"} ${className || ""}`}
    >
      {children}
    </button>
  );
};

export default IconButton;
