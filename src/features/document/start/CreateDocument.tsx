import Button from "@component/buttons/Button";
import Modal from "@component/modals/Modal";
import { useToast } from "@component/toast/ToastProvider";
import { createDocument } from "@service/documentServices";
import { useRouter } from "next/router";
import { useState } from "react";

interface CreateDocumentProps {
  showModal: boolean;
  close: () => void;
}

const CreateDocument: React.FC<CreateDocumentProps> = ({
  showModal,
  close,
}) => {
  const [input, setInput] = useState("");
  const router = useRouter();
  const { showToast } = useToast();

  const create = () => {
    const document = createDocument(input);

    if (!document) {
      return;
    }

    setInput("");
    close();
    showToast({
      message: `Utworzono dokument: ${document.filename}`,
      type: "success",
    });
    router.push(`/doc/${document.id}`);
  };

  return (
    <Modal
      active={showModal}
      onClose={close}
      Body={
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          type="text"
          className="outline-none w-full"
          placeholder="Wpisz nazwę dokumentu..."
          onKeyDown={(e) => e.key === "Enter" && create()}
        />
      }
      Footer={
        <>
          <Button type="link" ripple="dark" color="blue" onClick={close}>
            Anuluj
          </Button>
          <Button
            type="filled"
            ripple="light"
            color="blue"
            onClick={() => create()}
          >
            Utwórz
          </Button>
        </>
      }
    />
  );
};

export default CreateDocument;
