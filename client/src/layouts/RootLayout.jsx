import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NotificationToast from '../components/NotificationToast';

// Shared shell: the navbar and footer stay on screen, the page changes in <Outlet />.
// The toast is rendered once here, so every page can trigger it through Redux.
export default function RootLayout() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Outlet />
      </main>
      <Footer />
      <NotificationToast />
    </>
  );
}
