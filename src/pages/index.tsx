import HomePage from "@feature/home/HomePage";
import Head from "next/head";

interface HomeProps {}

const Home: React.FC<HomeProps> = () => {
  return (
    <>
      <Head>
        <title>Pracownia Dokumentów</title>
      </Head>
      <HomePage />
    </>
  );
};

export default Home;
