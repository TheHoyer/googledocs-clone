import {
  formatDocumentDate,
  listDocuments,
  StoredDocument,
  subscribeToDocuments,
} from "@service/documentServices";
import { useEffect, useState } from "react";
import RecentDocument from "./RecentDocument";

interface RecentDocumentsProps {}

const RecentDocuments: React.FC<RecentDocumentsProps> = ({}) => {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);

  useEffect(() => {
    const syncDocuments = () => {
      setDocuments(listDocuments());
    };

    syncDocuments();

    return subscribeToDocuments(syncDocuments);
  }, []);

  return (
    <div className="space-y-2 pb-8">
      {documents.map((document) => (
        <RecentDocument
          key={document.id}
          id={document.id}
          filename={document.filename}
          date={formatDocumentDate(document.createdAt)}
        />
      ))}
      {documents.length === 0 && (
        <p className="pb-8 text-sm text-gray-500">
          Nie masz jeszcze dokumentów. Kliknij Pusty i zacznij pisać.
        </p>
      )}
    </div>
  );
};

export default RecentDocuments;
