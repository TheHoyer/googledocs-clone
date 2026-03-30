import EditorPage from "@feature/document/editor/EditorPage";
import {
  getDocument,
  StoredDocument,
  subscribeToDocuments,
} from "@service/documentServices";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const Doc = () => {
  const router = useRouter();
  const { id } = router.query;
  const [document, setDocument] = useState<StoredDocument | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (!router.isReady || typeof id !== "string") {
      return;
    }

    const syncDocument = () => {
      setDocument(getDocument(id) ?? null);
    };

    syncDocument();

    return subscribeToDocuments(syncDocument);
  }, [id, router.isReady]);

  useEffect(() => {
    if (!router.isReady || typeof id !== "string") {
      return;
    }

    if (document === null) {
      router.replace("/");
    }
  }, [document, id, router, router.isReady]);

  if (!router.isReady || typeof id !== "string" || !document) {
    return null;
  }

  return (
    <>
      <Head>
        <title>{document.filename}</title>
      </Head>
      <EditorPage document={document} />
    </>
  );
};

export default Doc;
