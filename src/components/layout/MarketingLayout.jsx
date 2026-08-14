import Header from "./Header";
import Footer from "./Footer";
import FloatingChat from "../marketing/FloatingChat";

export default function MarketingLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingChat />
    </div>
  );
}
