import Icon from "@component/icon/Icon";

interface HeaderSearchProps {}

const HeaderSearch: React.FC<HeaderSearchProps> = () => {
  return (
    <div
      className="mx-5 md:mx-14 flex flex-grow items-center px-4 py-2.5
      bg-gray-100/90 text-gray-600 rounded-xl border border-transparent
      focus-within:text-gray-700 focus-within:bg-white focus-within:border-blue-200
      focus-within:shadow-md transition-all"
    >
      <Icon name="search" size="3xl" color="gray" />
      <input
        type="text"
        placeholder="Szukaj"
        className="flex-grow px-3 text-sm md:text-base bg-transparent outline-none"
      />
    </div>
  );
};

export default HeaderSearch;
