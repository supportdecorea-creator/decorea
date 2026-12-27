import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { LANDSCAPE_PROJECTS } from '../../data/landscapeProjects';
import { setSeo } from '../../utils/seo';

interface ProjectsPageProps {
  navigate: (path: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ navigate }) => {
  React.useEffect(() => {
    setSeo({
      title: 'Interior Inspiration & Styling — DeCorea',
      description: 'Curated living rooms, dining tables, and ambient bedroom sanctuaries styled with DeCorea home decor, lighting, and tableware.',
      path: '/projects',
    });
  }, []);

  return (
    <div className="bg-[#FAF0E2] min-h-screen py-10 sm:py-14 text-[#0D1B2A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5 mb-8">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? window.history.back() : navigate('/'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDF7EE] border border-[#DFD1BC] text-xs font-semibold text-[#0D1B2A] hover:border-[#9C6823] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#9C6823]" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-2 text-xs text-[#6C6052] px-3.5 py-1.5 rounded-xl bg-[#FDF7EE]/80 border border-[#DFD1BC]">
            <button type="button" onClick={() => navigate('/')} className="hover:text-[#0D1B2A] cursor-pointer">
              Home
            </button>
            <span>/</span>
            <span className="text-[#0D1B2A] font-semibold">Interior Inspiration</span>
          </span>
        </div>

        <div className="max-w-3xl mb-14">
          <p className="text-[10px] font-semibold text-[#9C6823] uppercase tracking-[0.26em] flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            DeCorea Styling Lookbook
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#0D1B2A] font-medium tracking-tight">
            Interior Inspiration &amp; Curations
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#5C5145] leading-relaxed">
            Explore how DeCorea brass lanterns, sculptural lighting, ceramic tableware, and decorative accents come together across living rooms, dining tables, and serene bedroom sanctuaries.
          </p>
        </div>

        <div className="space-y-12">
          {LANDSCAPE_PROJECTS.map((project, idx) => (
            <div
              key={project.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#FDF7EE] p-6 sm:p-10 rounded-3xl border border-[#DFD1BC] shadow-[0_14px_34px_-24px_rgba(13,27,42,0.22)]"
            >
              <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-8 aspect-square rounded-2xl bg-white border border-[#E6DAC7] overflow-hidden">
                    <img src={project.image} alt={project.title} className="w-full h-full object-contain p-4" />
                  </div>
                  <div className="col-span-4 flex flex-col gap-3">
                    {(project.gallery || []).slice(1, 3).map((g, gi) => (
                      <div key={gi} className="flex-1 rounded-2xl bg-white border border-[#E6DAC7] overflow-hidden">
                        <img src={g} alt={`${project.title} detail ${gi + 1}`} className="w-full h-full object-contain p-2" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`lg:col-span-6 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
                  <span className="px-3 py-1 rounded-full bg-[#0D1B2A] text-[#FAF0E2]">{project.tag}</span>
                  <span className="px-3 py-1 rounded-full bg-[#F2E5D2] text-[#9C6823]">{project.category}</span>
                </div>
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#0D1B2A] font-semibold">{project.title}</h2>
                  <p className="text-xs text-[#6C6052] mt-1">{project.location}</p>
                </div>
                <p className="text-sm text-[#4A443D] leading-relaxed">{project.description}</p>

                <div className="pt-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9C6823] mb-2.5">
                    Featured Pieces in This Edit
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#0D1B2A]">
                    {project.plantHighlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <i className="fa-solid fa-diamond text-[5px] text-[#9C6823]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        project.category.includes('Dining')
                          ? '/collections/dining'
                          : project.category.includes('Lighting')
                          ? '/collections/lighting'
                          : '/collections/home-decor'
                      )
                    }
                    className="px-6 py-3 rounded-xl bg-[#0D1B2A] hover:bg-[#9C6823] text-[#FAF0E2] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Shop This Look</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="px-6 py-3 rounded-xl border border-[#DFD1BC] hover:border-[#9C6823] text-[#0D1B2A] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Request Styling Help
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsPage;
