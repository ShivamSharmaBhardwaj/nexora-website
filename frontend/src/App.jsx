import { Component, lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import { Loading } from './components/ui';
import { company } from './data/company';
import { head } from './lib/seo';
import Home from './pages/Home';

const page = (load) => lazy(load);
const Products = page(() => import('./pages/Products'));
const ProductDetail = page(() => import('./pages/ProductDetail'));
const Demo = page(() => import('./pages/Demo'));
const Service = page(() => import('./pages/Service'));
const Tools = page(() => import('./pages/Tools'));
const Pricing = page(() => import('./pages/Pricing'));
const Reviews = page(() => import('./pages/Reviews'));
const Plan = page(() => import('./pages/Plan'));
const Contact = page(() => import('./pages/Contact'));
const Login = page(() => import('./pages/Login'));
const Account = page(() => import('./pages/Account'));
const Admin = page(() => import('./pages/Admin'));
const Guides = page(() => import('./pages/Guides'));
const Guide = page(() => import('./pages/Guides').then((m) => ({ default: m.Guide })));
const Questions = page(() => import('./pages/Questions'));
const About = page(() => import('./pages/About'));
const Legal = page(() => import('./pages/Legal'));
const NotFound = page(() => import('./pages/NotFound'));

const toolPages = {
  'merge-pdf': page(() => import('./tools/MergePdf')), 'split-pdf': page(() => import('./tools/SplitPdf')),
  'pdf-compressor': page(() => import('./tools/CompressPdf')), 'pdf-to-word': page(() => import('./tools/PdfToWord')),
  'pdf-to-excel': page(() => import('./tools/PdfToExcel')), 'pdf-to-image': page(() => import('./tools/PdfToImage')),
  'image-to-pdf': page(() => import('./tools/ImageToPdf')), 'image-resizer': page(() => import('./tools/ImageResizer')),
  'qr-generator': page(() => import('./tools/QrCode')), 'resume-builder': page(() => import('./tools/Resume')),
  'cover-letter': page(() => import('./tools/CoverLetter')), 'text-to-pdf': page(() => import('./tools/TextToPdf')),
};
function ToolPage() {
  const Tool = toolPages[useParams().id];
  return Tool ? <Tool /> : <NotFound />;
}

/** Title, scroll position and page-view counting on each navigation. */
function usePage() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const h = head(pathname.replace(/(.)\/$/, '$1')); if (h) { document.title = h.title; document.querySelector('meta[name=description]')?.setAttribute('content', h.description); document.querySelector('link[rel=canonical]')?.setAttribute('href', window.location.origin + (pathname === '/' ? '/' : pathname.replace(/\/$/, ''))); }
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    window.gtag?.('event', 'page_view', { page_path: pathname });
  }, [pathname, hash]);
  useEffect(() => {
    if (!company.analyticsId || window.location.hostname === 'localhost') return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${company.analyticsId}`;
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
    window.gtag('js', new Date());
    window.gtag('config', company.analyticsId, { send_page_view: false });
    window.gtag('event', 'page_view', { page_path: window.location.pathname });
  }, []);
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev) { if (prev.path !== this.props.path && this.state.failed) this.setState({ failed: false }); }
  render() {
    return this.state.failed
      ? <div className="wrap py-24 text-center"><h1 className="!text-3xl">This page did not load</h1><p className="my-4">Reloading usually fixes it.</p><button type="button" className="btn" onClick={() => window.location.reload()}>Reload</button></div>
      : this.props.children;
  }
}

export default function App() {
  usePage();
  const { pathname } = useLocation();
  return (
    <Layout>
      <Boundary path={pathname}>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:slug" element={<ProductDetail />} />
            <Route path="/demos/:slug" element={<Demo />} />
            <Route path="/services/:id" element={<Service />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/tools/:id" element={<ToolPage />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/testimonials" element={<Reviews />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/guides/:slug" element={<Guide />} />
            <Route path="/faq" element={<Questions />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<Navigate to="/login?forgot=1" replace />} />
            <Route path="/reset-password" element={<Login reset />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            {['privacy-policy', 'terms-of-service', 'refund-policy'].map((p) => <Route key={p} path={`/${p}`} element={<Legal page={p} />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Boundary>
    </Layout>
  );
}
