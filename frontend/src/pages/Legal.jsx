import { Link } from 'react-router-dom';
import { company } from '../data/company';

const Mail = () => <a className="link" href={`mailto:${company.email}`}>{company.email}</a>;
const pages = {
  'privacy-policy': ['Privacy policy', (
    <>
      <p>This explains what {company.name}, {company.city}, collects through this website and what we do with it.</p>
      <h2>Files you use in the tools</h2><p>PDFs, images and text you put into the tools are processed inside your own browser. They are not sent to our server, and we cannot see them.</p>
      <h2>What we do collect</h2>
      <ul><li>Enquiries: the name, contact details and message you send us, and the internet address it came from, to reply and to stop spam.</li><li>Accounts: your name, email and an encrypted form of your password.</li><li>Payments: the amount, date and payment ID. Card and UPI details go to Razorpay and never reach us.</li><li>Tool use: a daily count for each tool. For visitors without an account it is stored against a one-way code made from the internet address, and deleted after about 60 days.</li><li>Assistant: the questions you type, without your name, for up to 180 days. If we connect an outside AI service, your question is sent to Google to write the answer.</li><li>Reviews: the name, company and text you submit, shown publicly once approved.</li></ul>
      <h2>Other companies involved</h2><p>Razorpay processes payments, Google delivers our email and provides Google Analytics, which uses cookies to count visits, and PythonAnywhere hosts the website. We do not sell your information.</p>
      <h2>Your choices</h2><p>Write to <Mail /> to see, correct or delete what we hold about you. Payment records may have to be kept for tax purposes. You can block analytics cookies in your browser and the site will still work.</p>
    </>)],
  'terms-of-service': ['Terms of service', (
    <>
      <p>By using this website you agree to these terms. Website and software projects are covered by their own written agreement.</p>
      <h2>The tools</h2><ul><li>Use them only with files you have the right to use, and only for lawful purposes.</li><li>Conversions are not always perfect. Check the result before you rely on it, and keep your original file.</li><li>Do not try to break, overload or get around the limits of the website.</li></ul>
      <h2>Premium</h2><p>Premium is bought for a fixed number of days and ends on the date shown in your account. It is for one person and does not renew by itself.</p>
      <h2>Demos</h2><p>Product demos use invented sample data and show a simplified version. They are not a promise of exact features; that is what the quotation is for.</p>
      <h2>Responsibility</h2><p>The free tools are provided as they are. To the extent the law allows, our responsibility for Premium is limited to the amount you paid for the current period.</p>
      <h2>Law</h2><p>Indian law applies, and the courts at Agra have jurisdiction.</p>
    </>)],
  'refund-policy': ['Refund and cancellation policy', (
    <>
      <h2>Premium tools</h2><p>If Premium does not work for you, write to <Mail /> within 30 days of paying, with your payment ID, and we will refund that payment. Refunds go back to the original payment method through Razorpay. After we approve one, banks usually take 5 to 7 working days.</p>
      <h2>Cancellation</h2><p>There is no subscription to cancel. Premium ends by itself on the date shown in your account and you are not charged again.</p>
      <h2>Money deducted, but no Premium</h2><p>Open <Link className="link" to="/account">your account</Link> and choose “Check my payment”. If that does not find it, send us the payment ID.</p>
      <h2>Websites and software projects</h2><p>Payment stages and cancellation terms are written in the agreement for each project.</p>
    </>)],
};

export default function Legal({ page }) {
  const [title, body] = pages[page];
  return <div className="wrap pt-14"><h1 className="mb-6 !text-3xl sm:!text-4xl">{title}</h1><div className="prose-page">{body}<p className="pt-6 text-sm">Last updated: 28 December 2026</p></div></div>;
}
