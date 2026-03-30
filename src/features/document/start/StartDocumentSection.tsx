import Icon from "@component/icon/Icon";
import IconButton from "@component/icon/IconButton";
import { scrollToSectionById } from "@service/navigationServices";
import BlankDocument from "./BlankDocument";

interface StartDocumentSectionProps {}

const StartDocumentSection: React.FC<StartDocumentSectionProps> = () => {
  const scrollToDocuments = () => {
    const didScroll = scrollToSectionById("lista-dokumentow");

    if (!didScroll) {
      window.location.hash = "lista-dokumentow";
    }
  };

  return (
    <section
      id="nowy-dokument"
      className="bg-gradient-to-b from-slate-50 to-white pb-10 px-10 rounded-2xl border border-slate-200 scroll-mt-24"
    >
      <div className="flex items-center justify-between py-6">
        <h2 className="text-gray-700 text-lg font-medium">Rozpocznij nowy dokument</h2>
        <IconButton
          onClick={scrollToDocuments}
          ariaLabel="Przejdź do listy dokumentów"
          title="Przejdź do listy dokumentów"
        >
          <Icon name="more_vert" size="3xl" />
        </IconButton>
      </div>
      <BlankDocument />
    </section>
  );
};

export default StartDocumentSection;
