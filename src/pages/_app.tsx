import { ToastProvider } from "@component/toast/ToastProvider";
import "@style/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";

const App = ({ Component, pageProps }: AppProps) => {
  return (
    <ToastProvider>
      <Head>
        <title>Pracownia Dokumentów</title>
      </Head>
      <Component {...pageProps} />
    </ToastProvider>
  );
};

export default App;
