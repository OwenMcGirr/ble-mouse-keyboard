import './globals.css';
export const metadata = {
  title: 'BLE Mouse & Keyboard',
  description: 'Accessible Bluetooth remote for your computer',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
