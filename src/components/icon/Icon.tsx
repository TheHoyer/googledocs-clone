interface IconProps {
  name: string;
  size: string;
  color?: string;
}

const Icon: React.FC<IconProps> = ({ name, size, color }) => {
  const sizeClass =
    size === "md"
      ? "text-base"
      : size === "3xl"
        ? "text-2xl"
        : size === "5xl"
          ? "text-4xl"
          : "text-xl";

  const colorClass =
    color === "blue"
      ? "text-blue-600"
      : color === "gray"
        ? "text-gray-500"
        : "text-gray-700";

  return (
    <span className={`material-icons leading-none ${sizeClass} ${colorClass}`}>
      {name}
    </span>
  );
};

export default Icon;
