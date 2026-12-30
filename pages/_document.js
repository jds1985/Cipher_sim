import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.ico?v=armor" sizes="any" />
        <link rel="icon" href="/icon.svg?v=armor" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=armor" />
        <meta name="theme-color" content="#35383e" />
      </Head>
      <body style={{ margin: 0, background: "#35383e" }}>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
