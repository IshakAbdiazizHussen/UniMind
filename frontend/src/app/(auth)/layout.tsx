import { TopNavbar } from "@/components/top-navbar";

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <TopNavbar />
      {children}
    </>
  );
}
