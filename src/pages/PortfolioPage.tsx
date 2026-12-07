import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage.tsx';
import { PORTFOLIO_PROJECTS } from '../data/brandData.ts';

export function PortfolioPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [filter, setFilter] = useState<string>('All');

  const selectedProject = slug ? PORTFOLIO_PROJECTS.find((p) => p.slug === slug) : undefined;

  if (slug && !selectedProject) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
          Case Study Not Found
        </h1>
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]"
        >
          Back to Portfolio
        </Link>
      </div>
    );
  }

  if (selectedProject) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
        <div className="flex items-center justify-between text-xs text-[#5C534A] dark:text-[#B8AFA3]">
          <div>
            <Link to="/" className="hover:underline">Home</Link> /{' '}
            <Link to="/portfolio" className="hover:underline">Portfolio</Link> /{' '}
            <span className="text-[#2A0202] dark:text-[#D4AB6E]">{selectedProject.title}</span>
          </div>
          <Link to="/portfolio" className="inline-flex items-center gap-1.5 hover:text-[#2A0202] dark:hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        <div className="space-y-4">
          <div className="text-xs font-medium text-[#B68B4C] dark:text-[#D4AB6E]">
            {selectedProject.category} · {selectedProject.label}
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
            {selectedProject.title}
          </h1>
          <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">{selectedProject.summary}</p>
        </div>

        <div className="aspect-16/9 border border-[#E6DFD3] dark:border-[#2C2621] overflow-hidden">
          <SmartImage src={selectedProject.image} alt={selectedProject.title} eager className="w-full h-full object-cover" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2A0202] dark:text-[#D4AB6E]">
              The Challenge
            </h2>
            <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{selectedProject.challenge}</p>
          </div>
          <div className="p-6 bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2A0202] dark:text-[#D4AB6E]">
              Strategic Approach
            </h2>
            <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{selectedProject.approach}</p>
          </div>
        </div>

        <div className="p-6 bg-[#F4F0E8] dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D]">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#2A0202] dark:text-[#D4AB6E] mb-4">
            Demonstration Deliverables
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedProject.deliverables.map((d, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-sm text-[#1A1614] dark:text-[#F4EFE6]">
                <Check className="w-4 h-4 text-[#032805] dark:text-[#D4AB6E]" />
                <span>{d}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 bg-[#032805] text-[#F4EFE6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-editorial text-xl font-semibold">Want a similar architecture for your brand?</h3>
            <p className="text-xs text-[#F4EFE6]/80 mt-1">Share your project brief and our team will prepare a tailored plan.</p>
          </div>
          <Link
            to="/get-started"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#D4AB6E] text-[#1A1614] whitespace-nowrap"
          >
            <span>Start Your Project</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const filtered =
    filter === 'All' ? PORTFOLIO_PROJECTS : PORTFOLIO_PROJECTS.filter((p) => p.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="text-xs text-[#5C534A] dark:text-[#B8AFA3] mb-4">
        <Link to="/" className="hover:underline">Home</Link> / <span>Portfolio</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2A0202] dark:text-[#F4EFE6]">
            Selected Work & Demonstration Case Studies
          </h1>
          <p className="text-base text-[#5C534A] dark:text-[#B8AFA3]">
            Transparent demonstration case studies illustrating EGrothix's design, strategy, and engineering standards.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#E6DFD3]/60 dark:bg-[#1C1916] self-start">
          {['All', 'Branding', 'Web Design', 'Performance'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filter === cat
                  ? 'bg-[#2A0202] text-[#F4EFE6] dark:bg-[#D4AB6E] dark:text-[#1A1614]'
                  : 'text-[#5C534A] dark:text-[#B8AFA3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filtered.map((project) => (
          <article
            key={project.id}
            className="bg-white dark:bg-[#141210] border border-[#E6DFD3] dark:border-[#26211D] flex flex-col justify-between"
          >
            <div>
              <div className="aspect-4/3 overflow-hidden border-b border-[#E6DFD3] dark:border-[#26211D]">
                <SmartImage src={project.image} alt={project.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 space-y-3">
                <div className="text-xs text-[#B68B4C] dark:text-[#D4AB6E]">
                  {project.category} · {project.label}
                </div>
                <h2 className="text-lg font-semibold text-[#1A1614] dark:text-[#F4EFE6]">{project.title}</h2>
                <p className="text-sm text-[#5C534A] dark:text-[#B8AFA3] leading-relaxed">{project.summary}</p>
              </div>
            </div>
            <div className="px-6 pb-6">
              <Link
                to={`/portfolio/${project.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2A0202] dark:text-[#D4AB6E] hover:underline"
              >
                <span>Read Case Study</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
