import { Link, useParams } from 'react-router-dom';
import { Faq, PageHead } from '../components/ui';
import { company } from '../data/company';
import { guideOrder, guides } from '../data/guides';
import { software } from '../data/software';
import NotFound from './NotFound';

const day = (d) => `${Number(d.slice(8))} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
export const GuideLinks = ({ list }) => <ul className="grid gap-3 sm:grid-cols-2">{list.map((k) => <li key={k}><Link to={`/guides/${k}`} className="card block h-full p-5 hover:bg-lime dark:hover:text-navy [&:hover_*]:!text-navy"><span className="block text-xl font-bold leading-snug text-ink">{guides[k].title}</span><span className="mt-2 block">{guides[k].meta}</span></Link></li>)}</ul>;

export default function Guides() {
  return <><PageHead title="Guides">Short answers with a worked example, for the jobs our software does. You can use them with a register or a sheet too.</PageHead><div className="wrap"><GuideLinks list={guideOrder} /></div></>;
}

const Grid = ({ head, rows }) => <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0"><table className="w-full min-w-[460px] rounded-2xl bg-card text-left text-base"><thead><tr className="border-b-2 border-line">{head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-bold text-ink">{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j} className="px-4 py-3 align-top">{c}</td> : <th key={j} scope="row" className="px-4 py-3 align-top font-bold text-ink">{c}</th>))}</tr>)}</tbody></table></div>;

export function Guide() {
  const g = guides[useParams().slug]; if (!g) return <NotFound />;
  const s = software[g.about]; const more = guideOrder.filter((k) => guides[k] !== g).sort((a, b) => (guides[b].about === g.about) - (guides[a].about === g.about)).slice(0, 4);
  return (
    <div className="wrap pt-10">
      <Link className="link" to="/guides">All guides</Link>
      <article className="mt-5 max-w-3xl">
        <h1 className="!text-[clamp(34px,4.6vw,60px)]">{g.title}</h1>
        <p className="mt-4">By {company.name}, {company.city}. Updated <time dateTime={g.updated}>{day(g.updated)}</time>.</p>
        <p className="mt-6 text-[21px] leading-relaxed text-ink">{g.answer}</p>
        {g.sections.map((x) => <section key={x.h} className="mt-12"><h2 className="!text-[30px]">{x.h}</h2>{x.p?.map((t) => <p key={t} className="mt-4 text-lg leading-relaxed">{t}</p>)}{x.list && <ul className="mt-4 list-disc space-y-2.5 pl-6 text-lg leading-relaxed">{x.list.map((t) => <li key={t}>{t}</li>)}</ul>}{x.table && <div className="mt-5"><Grid {...x.table} /></div>}</section>)}
        <section className="mt-12"><h2 className="!text-[30px]">Questions</h2><div className="mt-4"><Faq items={g.faq} /></div></section>
        {g.sources.length > 0 && <section className="mt-10"><h2 className="!text-[24px]">Sources</h2><ul className="mt-3 list-disc space-y-1.5 pl-6">{g.sources.map(([n, u]) => <li key={u}><a className="link" href={u} target="_blank" rel="noreferrer">{n}</a></li>)}</ul></section>}
      </article>
      {s && <section className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-navy p-7 text-white sm:p-9"><div className="max-w-xl"><h2 className="!text-3xl !text-white">{s.name} does this for you</h2><p className="mt-3 text-lg text-[#C9D7E8]">{s.answer.split('. ')[0]}.</p></div><span className="flex flex-wrap gap-3"><Link className="btn !bg-lime !text-navy hover:!bg-white" to={`/demos/${g.about}`}>Open the demo</Link><Link className="btn !bg-panel !text-white hover:!bg-white hover:!text-navy" to={`/products/${g.about}`}>About {s.name}</Link></span></section>}
      <section className="mt-16"><h2 className="mb-6 !text-3xl">More guides</h2><GuideLinks list={more} /></section>
    </div>
  );
}
