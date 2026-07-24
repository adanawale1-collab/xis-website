import Link from "next/link";

export const metadata = {
  title: "Tirtiridda xogta",
  description: "Habka codsiga tirtiridda xogta adeegyada XIS.",
};

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  return (
    <main className="legal-page">
      <h1>Tirtiridda xogta</h1>
      {code ? (
        <p>
          Codsigaaga waa la helay. Lambarka raadraaca waa <strong>{code}</strong>.
        </p>
      ) : (
        <>
          <p>
            Haddii aad rabto in xogta Facebook ee lagu xiriiriyay XIS la tirtiro,
            ka gooy Facebook Page-ka qaybta maamulka ama nagala soo xiriir bogga
            xiriirka.
          </p>
          <p>
            Codsiyada la xaqiijiyay waxaa laga saarayaa tokens-ka xiriirka iyo
            xogta koontada bulshada ee ku kaydsan nidaamka XIS.
          </p>
        </>
      )}
      <Link className="btn btn-primary" href="/">
        Bogga hore
      </Link>
    </main>
  );
}
