import HeaderLeft from "./HeaderLeft";
import HeaderRight from "./HeaderRight";
import HeaderSearch from "./HeaderSearch";

interface HeaderProps {}

const Header: React.FC<HeaderProps> = ({}) => {
  return (
    <header
      className="sticky top-0 z-50 flex items-center px-4 py-2
      border-b border-slate-200/80 bg-white/90 backdrop-blur-md"
    >
      <HeaderLeft />
      <HeaderSearch />
      <HeaderRight />
    </header>
  );
};

export default Header;
