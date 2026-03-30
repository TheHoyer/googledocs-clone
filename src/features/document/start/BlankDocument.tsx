import Image from "next/image";
import { useState } from "react";
import CreateDocument from "./CreateDocument";

interface BlankDocumentProps {}

const BlankDocument: React.FC<BlankDocumentProps> = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <CreateDocument showModal={showModal} close={() => setShowModal(false)} />
      <div
        className="relative h-52 w-40 border-2 cursor-pointer
            hover:border-blue-700 transform duration-200 transition-colors
            ease-in-out"
        onClick={() => setShowModal(!showModal)}
      >
        <Image
          src="/images/docs-blank.png"
          fill
          sizes="160px"
          className="object-cover"
          alt="Pusty dokument"
        />
      </div>
      <p className="ml-2 mt-2 font-semibold text-sm text-gray-700">Pusty</p>
    </>
  );
};

export default BlankDocument;
