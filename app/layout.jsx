import './globals.css';
import { PopupProvider } from '@/components/PopupProvider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import HideOnAdmin from '@/components/HideOnAdmin';

export const metadata = {
  title: {
    default: 'Pal Build Well – Premium Interior Design, Delhi',
    template: '%s – Pal Build Well',
  },
  description:
    'Pal Build Well – Premium Interior Design Services in Delhi. Space Planning, 3D Visualization, Turnkey Solutions & more. Call +91 9870373664.',
  keywords:
    'interior design delhi, home interior, office interior, 3d visualization, turnkey interior, renovation delhi, Pal Build Well',
  authors: [{ name: 'Pal Build Well' }],
  openGraph: {
    title: 'Pal Build Well – Premium Interior Design, Delhi',
    description:
      'Transform your space with Pal Build Well – expert interior designers in Delhi offering residential, commercial & turnkey solutions.',
    type: 'website',
  },
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body>
        <PopupProvider>
          <HideOnAdmin>
            <Navbar />
          </HideOnAdmin>
          {children}
          <HideOnAdmin>
            <Footer />
          </HideOnAdmin>
        </PopupProvider>
        <Reveal />
      </body>
    </html>
  );
}
