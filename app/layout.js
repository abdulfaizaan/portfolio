import './globals.css';
import Effects from './effects';

export const metadata = {
  title: 'Faizaan — Developer & Product Builder',
  description:
    'Abdul Faizaan — developer and product-minded engineer building thoughtful web experiences and useful software.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div id="preloader">
          <div className="load-inner">
            <div className="load-brand">
              <span>FAIZAAN / PORTFOLIO</span>
              <b id="loadPct">00%</b>
            </div>
            <div className="load-track">
              <div className="load-bar"></div>
            </div>
          </div>
        </div>
        <div className="noise"></div>
        <Effects />
        {children}
      </body>
    </html>
  );
}
