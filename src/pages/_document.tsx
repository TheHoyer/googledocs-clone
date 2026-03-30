import NextDocument, { Html, Head, Main, NextScript } from "next/document";

class Document extends NextDocument {
  render() {
    return (
      <Html lang="pl">
        <Head>
          <meta
            name="description"
            content="Lokalny edytor dokumentów działający bez logowania"
          />
          <meta
            name="keywords"
            content="edytor dokumentów, lokalny edytor, notatki, cv"
          />
          <meta name="mobile-web-app-capable" content="yes" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content="Pracownia Dokumentów" />
          <meta property="og:url" content="http://localhost:3000" />
          <meta property="og:image" content="/images/banner.png" />
          <meta
            property="og:description"
            content="Lokalny edytor dokumentów działający bez logowania"
          />
          <meta property="og:site_name" content="http://localhost:3000" />
          <link rel="icon" href="/icons/favicon.ico" />
          <link
            href="https://fonts.googleapis.com/icon?family=Material+Icons"
            rel="stylesheet"
          />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default Document;
