interface DefaultWrapperProps {
  children: React.ReactNode;
}

const DefaultWrapper: React.FC<DefaultWrapperProps> = ({ children }) => {
  return <div className="max-w-5xl mx-auto px-4 md:px-6 py-6">{children}</div>;
};

export default DefaultWrapper;
