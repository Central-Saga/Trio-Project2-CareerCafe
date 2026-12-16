'use client';

export default function GlobalError({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <h2 className="text-2xl font-bold">Terjadi kesalahan</h2>
          <p className="mt-4">Maaf, kami mengalami kendala teknis. Silakan coba lagi.</p>
          <button
            onClick={() => reset()}
            className="mt-6 px-4 py-2 bg-blue-600 text-white rounded"
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  );
}
