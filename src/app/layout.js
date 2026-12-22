import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata = {
  title: {
    default: "MediBook — Find your doctor. Book your time.",
    template: "%s · MediBook",
  },
  description:
    "MediBook is a modern doctor appointment booking platform. Discover trusted specialists, book a time that fits your life, pay securely and manage every visit in one place.",
};

export const viewport = {
  themeColor: "#cc8c05",
  width: "device-width",
  initialScale: 1,
};

// This tiny script runs BEFORE the page paints. It reads the saved theme
// (or the operating system preference) and adds the "dark" class to <html>.
// That is why the page never flashes the wrong theme on refresh.
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("medibook-theme");
    var theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    if (theme === "dark") document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = theme;
  } catch (error) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
