import { ArrowDown, ArrowRight, ArrowUpRight, Check, Clock3, Database, FileCheck2, FlaskConical, Github, Layers3, Package, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { ScoreDistribution } from '../components/ScoreDistribution';
import { SectionHeading } from '../components/SectionHeading';
import { qualityLevels, topics } from '../data/benchmark';
import data from '../data/leaderboard.json';
import { asset, githubUrl, huggingFaceUrl, iclrUrl, paperUrl } from '../lib/site';

const stats = [
  { value: '40', label: 'Executable tasks' },
  { value: '7', label: 'Scientific topics' },
  { value: '29', label: 'Input subtypes' },
  { value: '17', label: 'Configurations' },
  { value: '1,000', label: 'Base outcomes' },
];

const differentiators = [
  {
    icon: Layers3,
    number: '01',
    title: 'Paper-derived workflows',
    text: 'Real published research becomes executable, long-horizon tasks—not isolated questions or short analytical prompts.',
  },
  {
    icon: FileCheck2,
    number: '02',
    title: 'Tangible scientific products',
    text: 'Agents must deliver usable datasets with scientific metadata, reproducible code, logs, and required supporting materials.',
  },
  {
    icon: ScanSearch,
    number: '03',
    title: 'Validation beyond matching',
    text: 'Expert and agent products face the same independent observations, making improvement beyond reference quality measurable.',
  },
  {
    icon: Clock3,
    number: '04',
    title: 'Long-horizon execution',
    text: 'Multi-stage workflows test whether agents can carry scientific details through data decoding, processing, analysis, and delivery.',
  },
];

export function HomePage() {
  return (
    <>
      <PageMeta title="Research-quality Earth data" description="EarthDataBench evaluates LLM agents on 40 executable, paper-derived Earth-science data-production workflows." />
      <section className="hero hero-centered">
        <div className="container">
          <div className="hero-copy">
            <a className="conference-pill" href={iclrUrl} target="_blank" rel="noreferrer">
              <span>ICLR 2027</span> OpenReview <ArrowUpRight size={13} />
            </a>
            <h1>EarthDataBench</h1>
            <p className="hero-question">Can AI agents produce <em>research-quality</em> Earth data?</p>
            <p className="hero-description">
              EarthDataBench evaluates LLM agents on <strong>40 executable, paper-derived workflows</strong>—from heterogeneous scientific inputs to validated data products.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/leaderboard">Explore the results <ArrowRight size={17} /></Link>
              <a className="button button-secondary" href={paperUrl} target="_blank" rel="noreferrer">arXiv paper <ArrowUpRight size={16} /></a>
              <a className="button button-secondary" href={iclrUrl} target="_blank" rel="noreferrer">ICLR / OpenReview <ArrowUpRight size={16} /></a>
              <Link className="button button-secondary" to="/docs/getting-started">Get started</Link>
            </div>
            <div className="hero-project-links" aria-label="Project links">
              <a className="button button-secondary" href={githubUrl} target="_blank" rel="noreferrer" aria-label="EarthDataBench on GitHub"><Github size={15} /> GitHub <ArrowUpRight size={13} /></a>
              <a className="button button-secondary" href={huggingFaceUrl} target="_blank" rel="noreferrer" aria-label="EarthDataBench Public A on Hugging Face"><Package size={15} /> Hugging Face: Public A <ArrowUpRight size={13} /></a>
            </div>
            <Link className="hero-doc-link" to={{ pathname: '/', hash: '#how-it-works' }}>See how the benchmark works <ArrowDown size={14} /></Link>
          </div>
          <figure className="hero-overview">
            <a href={asset('earthdatabench-overview.png')} target="_blank" rel="noreferrer" aria-label="Open the EarthDataBench overview image">
              <img src={asset('earthdatabench-overview.png')} alt="EarthDataBench seven scientific domains, example data products, and the workflow from raw data through an LLM agent to independent validation" />
            </a>
            <figcaption>40 PAPER-DERIVED TASKS · 7 EARTH-SCIENCE DOMAINS · INDEPENDENT VALIDATION</figcaption>
          </figure>
        </div>
      </section>

      <section className="stats-band" aria-label="Benchmark at a glance">
        <div className="container stats-grid">
          {stats.map((stat) => <div className="stat" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
        </div>
      </section>

      <section className="section">
        <div className="container difference-layout">
          <div className="difference-intro">
            <span className="eyebrow">BEYOND QUESTION ANSWERING</span>
            <h2>What makes EarthDataBench different</h2>
            <p>A benchmark for the work behind the science—not just the answer at the end.</p>
          </div>
          <div className="differentiator-grid">
            {differentiators.map(({ icon: Icon, ...item }) => (
              <article className="differentiator-card" key={item.number}>
                <div className="differentiator-top"><Icon size={23} /><span>{item.number}</span></div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tinted" id="coverage">
        <div className="container">
          <SectionHeading
            eyebrow="BENCHMARK COVERAGE"
            title="One benchmark. Seven Earth-science topics."
            description="Tasks combine diverse sources, processing mechanisms, and product types. Labels are non-exclusive: one workflow may involve several kinds of input and processing."
          />
          <div className="topic-pills">
            {topics.map((topic) => (
              <div className="topic-pill" key={topic.id} style={{ '--topic-color': topic.color } as React.CSSProperties}>
                <i /> <span>{topic.name}</span> <strong>{topic.tasks}</strong><small>tasks</small>
              </div>
            ))}
          </div>
          <figure className="paper-figure">
            <div className="figure-scroll" tabIndex={0} role="region" aria-label="Scrollable benchmark coverage figure">
              <img src={asset('benchmark-overview.svg')} alt="Coverage of 40 EarthDataBench tasks by scientific topic, input data, processing mechanism, and target product" loading="lazy" />
            </div>
            <figcaption><span>Figure 01</span> Scientific inputs span 6 families and 29 subtypes; 65% of tasks combine multiple families. Ten processing mechanisms support 162 concrete workflow steps.</figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <SectionHeading
            eyebrow="TASK → PRODUCT → EVIDENCE"
            title="From raw inputs to research-ready data."
            description="Every task provides public inputs, a scientific objective, and an output contract. Expert products, independent observations, and evaluators remain hidden from the agent."
          />
          <div className="workflow-steps">
            {[
              { icon: Database, n: '01', title: 'Scientific inputs', text: 'Satellite, in-situ, laboratory, model, reanalysis, and derived data.' },
              { icon: Layers3, n: '02', title: 'Agent execution', text: 'Inspect, decode, align, process, analyze, and generate in a controlled environment.' },
              { icon: FileCheck2, n: '03', title: 'Product contract', text: 'Scientific data plus reproducible code, logs, and required reports or figures.' },
              { icon: FlaskConical, n: '04', title: 'Scientific evaluation', text: 'Usability and consistency, followed by reference comparison and independent validation.' },
            ].map(({ icon: Icon, ...step }) => (
              <article className="workflow-step" key={step.n}>
                <div className="step-icon"><Icon size={20} /></div>
                <span>{step.n}</span><h3>{step.title}</h3><p>{step.text}</p>
              </article>
            ))}
          </div>
          <div className="quality-panel">
            <div className="quality-intro">
              <span className="eyebrow">CUMULATIVE QUALITY GATES</span>
              <h3>A score that means something scientific.</h3>
              <p>Each level requires every preceding level to pass. A plausible file is not enough: expert quality requires both reference agreement and independent validation.</p>
              <Link className="text-link" to="/docs/evaluation">Read the evaluation protocol <ArrowRight size={15} /></Link>
            </div>
            <div className="quality-ladder">
              {qualityLevels.map((level, index) => (
                <div className={`quality-level quality-level-${index}`} key={level.score}>
                  <strong>{level.score}</strong>
                  <div><span>{level.level}</span><h4>{level.title}</h4><p>{level.text}</p></div>
                  {index > 0 && <Check size={17} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section findings-section">
        <div className="container">
          <SectionHeading
            eyebrow="KEY FINDINGS / 1,000 BASE OUTCOMES"
            title="Scientific consistency does not guarantee expert quality."
            description="Across 17 model–harness configurations, agents often produce scientifically plausible outputs. Far fewer reach the quality of expert-produced references."
          />
          <div className="findings-grid">
            <div className="findings-chart-card">
              <div className="finding-card-head"><span>OUTCOME DISTRIBUTION</span><span>SHARE (%)</span></div>
              <ScoreDistribution counts={data.snapshot.scoreCounts} />
              <p>Only 7 of 1,000 outcomes reach 0.8; none reach 1.0.</p>
            </div>
            <div className="finding-metrics">
              <article><strong>{data.snapshot.pooled.scientificConsistency.toFixed(1)}<sup>%</sup></strong><span>reach scientific consistency</span><p>Pass task-specific scientific checks at score 0.4 or higher.</p></article>
              <article><strong>{data.snapshot.pooled.expert.toFixed(1)}<sup>%</sup></strong><span>reach expert-reference quality</span><p>Meet reference agreement and independent-validation requirements.</p></article>
              <article><strong>{data.snapshot.pooled.beyond.toFixed(1)}<sup>%</sup></strong><span>outperform expert references</span><p>Improve on independent validation by a predefined positive margin.</p></article>
            </div>
          </div>
          <div className="findings-conclusion">
            <span>THE BOTTLENECK</span>
            <p>Reliable execution—not method specification alone—remains the central challenge.</p>
            <Link className="button button-light" to="/leaderboard">View all configurations <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section final-cta-section">
        <div className="container final-cta">
          <div><span className="eyebrow">EXPLORE EARTHDATABENCH</span><h2>Inspect the evidence.<br />Run the workflow.</h2></div>
          <div><p>Compare 17 model–harness configurations, understand the scoring protocol, or start with a local demo.</p><div className="hero-actions"><Link className="button button-primary" to="/leaderboard">Leaderboard <ArrowRight size={16} /></Link><Link className="button button-secondary" to="/docs/getting-started">Get started <ArrowUpRight size={16} /></Link></div></div>
        </div>
      </section>
    </>
  );
}
