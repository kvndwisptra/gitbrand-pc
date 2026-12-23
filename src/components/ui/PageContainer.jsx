export default function PageContainer({
  children,
  className = "",
}) {
  return (
    <main
      className={`container-store py-6 md:py-10 ${className}`}
    >
      {children}
    </main>
  );
}