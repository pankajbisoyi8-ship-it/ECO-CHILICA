import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Waves,
  History,
  Award,
  Compass,
  Bird,
  Fish,
  Landmark,
  MapPin,
  ArrowRight,
  Calendar,
  Sparkles,
  Users,
  Anchor,
  Leaf,
} from 'lucide-react';
import Container from '../ui/Container';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

const CHILIKA_STATS = [
  {
    value: '1,165 km²',
    label: 'Monsoon Expanse',
    detail: '906 km² in summer across Puri, Khordha & Ganjam',
    accent: 'text-lagoon-700 bg-lagoon-50 border-lagoon-200/80',
  },
  {
    value: '1981',
    label: "India's 1st Ramsar Site",
    detail: 'Wetland of International Importance',
    accent: 'text-teal-700 bg-teal-50 border-teal-200/80',
  },
  {
    value: '150+',
    label: 'Irrawaddy Dolphins',
    detail: 'One of only two lagoons worldwide hosting them',
    accent: 'text-sky-700 bg-sky-50 border-sky-200/80',
  },
  {
    value: '1M+',
    label: 'Migratory Waterfowl',
    detail: '225+ bird species along the Central Asian Flyway',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200/80',
  },
  {
    value: '317+',
    label: 'Aquatic Species',
    detail: 'Fish, mud crabs, tiger prawns & molluscs',
    accent: 'text-cyan-700 bg-cyan-50 border-cyan-200/80',
  },
  {
    value: '200K+',
    label: 'Fisher Livelihoods',
    detail: 'Traditional communities across 130+ lakeside villages',
    accent: 'text-amber-700 bg-amber-50 border-amber-200/80',
  },
];

const TIMELINE_EVENTS = [
  {
    era: '~20,000 – 3,500 BCE',
    title: 'Geological Birth of the Lagoon',
    tag: 'Natural Origin',
    tone: 'teal',
    description:
      'Silt carried by the Mahanadi delta combined with Bay of Bengal longshore currents to build sand spits and barrier islands, enclosing a coastal bay into Asia’s largest brackish lagoon.',
  },
  {
    era: '2nd Century BCE – 12th Century CE',
    title: 'Ancient Kalinga Maritime Gateway',
    tag: 'Maritime Heritage',
    tone: 'ocean',
    description:
      'Celebrated in classical Odia and Sanskrit lore, Chilika sheltered Kalinga’s seafaring Sadhabas whose Boita trading ships sailed from nearby coastal ports toward Java, Bali, and Sumatra.',
  },
  {
    era: '18th – 19th Century',
    title: 'Island Shrines & Historic Surveys',
    tag: 'Cultural Era',
    tone: 'amber',
    description:
      'Coastal salt pans flourished around Rambha and Parikud while revered island shrines like Maa Kalijai became spiritual anchors for sailors, alongside early cartographic surveys and Breakfast Island beacon.',
  },
  {
    era: '1 October 1981',
    title: "India's First Ramsar Wetland",
    tag: 'Global Recognition',
    tone: 'green',
    description:
      'Recognizing its extraordinary avian flyway and brackish biodiversity, Chilika Lake—alongside Keoladeo—was designated as India’s very first Ramsar Site of International Importance.',
  },
  {
    era: '1992 – 1993',
    title: 'Ecological Crisis & Birth of CDA',
    tag: 'Conservation Turn',
    tone: 'amber',
    description:
      'Heavy siltation choked the outer sea mouth, lowering salinity, spreading invasive weeds, and hurting fisheries. Odisha formed the Chilika Development Authority (1992) as Chilika entered the Montreux Record (1993).',
  },
  {
    era: '2000 – November 2002',
    title: 'Science-Led Sea Mouth Restoration',
    tag: 'Global Triumph',
    tone: 'teal',
    description:
      'Opening a new mouth to the Bay of Bengal at Sipakuda restored natural tidal flushing and salinity gradients. In Nov 2002, Chilika became the first Asian site removed from the Montreux Record and won the Ramsar Award.',
  },
  {
    era: 'Present Day',
    title: 'Community Guardianship & EcoWatch',
    tag: 'Living Future',
    tone: 'green',
    description:
      'Former poachers at Mangalajodi now lead global eco-tourism conservation, telemetry buoys monitor 4 ecological sectors, and Chilika EcoWatch connects citizens directly with lagoon stewards.',
  },
];

const BIODIVERSITY_HIGHLIGHTS = [
  {
    title: 'Endangered Irrawaddy Dolphins',
    scientific: 'Orcaella brevirostris',
    category: 'Flagship Mammal',
    image: '/images/irrawaddy-dolphin.jpg',
    imagePos: 'object-[50%_25%]',
    stat: '~150–180 Individuals',
    summary:
      'Chilika is one of only two lagoons on Earth supporting a resident Irrawaddy dolphin population. Frequently sighted near Satapada and the Outer Channel, they share a centuries-old peaceful coexistence with traditional artisanal fishers.',
  },
  {
    title: 'Central Asian Flyway Sanctuary',
    scientific: '225+ Avian Species',
    category: 'Wintering Haven',
    image: '/images/gallery/nalabana-flamingos.jpg',
    imagePos: 'object-center',
    stat: 'Over 1 Million Birds',
    summary:
      'Every winter, Greater Flamingos, Bar-headed Geese, Northern Pintails, and Spot-billed Pelicans arrive from Siberia, Lake Baikal, Mongolia, and the Caspian region to forage across Nalabana’s shallow mudflats.',
  },
  {
    title: 'Brackish Fisheries & Seagrass Beds',
    scientific: '317+ Fish & Shellfish',
    category: 'Aquatic Mosaic',
    image: '/images/gallery/chilika-pelicans-poles.jpg',
    imagePos: 'object-center',
    stat: '4 Salinity Zones',
    summary:
      'Blending freshwater rivers in the north with marine tides in the east, Chilika’s lush seagrass meadows sustain iconic Mud Crabs (Scylla serrata), Tiger Prawns, Hilsa, and Grey Mullet.',
  },
  {
    title: 'Mangalajodi Community Conservation',
    scientific: 'Freshwater Marshland',
    category: 'Eco-Stewardship',
    image: '/images/gallery/mangalajodi-birds.jpg',
    imagePos: 'object-center',
    stat: '300,000+ Marsh Birds',
    summary:
      'On the northeastern fringe, a grassroots transformation turned erstwhile bird poachers into expert wetland protectors guiding silent wooden rowboats through lotus and reed channels.',
  },
];

const CULTURAL_PILLARS = [
  {
    icon: Landmark,
    title: 'Maa Kalijai & Makar Sankranti',
    description:
      'Perched on a rocky island mid-lagoon, Maa Kalijai is revered as the protective deity of Chilika’s fishers and boatmen. Every January, Makar Mela draws thousands of devotees across shimmering waters.',
  },
  {
    icon: Anchor,
    title: 'Boita Bandana & Kalinga Lore',
    description:
      'Each Kartika Purnima, coastal Odisha floats illuminated miniature boats (Boitas) in memory of ancient Kalinga mariners who set sail during favorable northeast monsoon winds from Chilika’s coast.',
  },
  {
    icon: Users,
    title: 'Artisanal Lagoon Craft',
    description:
      'Generations of fishing communities across Satapada, Balugaon, and Krushnaprasad preserve handcrafted wooden country boats, bamboo traps, and folk songs celebrating the lagoon’s seasonal tides.',
  },
];

const FAMOUS_DESTINATIONS = [
  {
    id: 1,
    name: 'Satapada & Sea Mouth',
    sector: 'Outer Channel · Puri',
    bestTime: 'Nov – Feb',
    image: '/images/gallery/satapada-estuary.jpg',
    description:
      'Gateway to Irrawaddy dolphin sightings, shifting sandbars of Rajhans Island, and the dramatic meeting point of Chilika with the Bay of Bengal.',
  },
  {
    id: 2,
    name: 'Nalabana Bird Sanctuary',
    sector: 'Central Core · 15.5 km²',
    bestTime: 'Dec – Feb',
    image: '/images/gallery/nalabana-flamingos.jpg',
    description:
      'A protected Ramsar island sanctuary that submerges in monsoon and emerges each winter as India’s grandest stage for flamingos, geese, and waders.',
  },
  {
    id: 5,
    name: 'Kalijai Island Temple',
    sector: 'Central-South Lagoon',
    bestTime: 'Year-round',
    image: '/images/gallery/kalijai-aerial-view.jpg',
    description:
      'Sacred island hillock surrounded by deep emerald waters, Eastern Ghats silhouettes, and soaring White-bellied Sea Eagles.',
  },
  {
    id: 6,
    name: 'Mangalajodi Wetlands',
    sector: 'Northern Fringe · Khordha',
    bestTime: 'Nov – Feb',
    image: '/images/gallery/mangalajodi-marsh.jpg',
    description:
      'World-renowned community-led birding marsh explored solely by silent non-motorized wooden boats at golden sunrise.',
  },
  {
    id: 4,
    name: 'Rambha Bay & Islands',
    sector: 'Southern Sector · Ganjam',
    bestTime: 'Oct – Mar',
    image: '/images/gallery/rambha-bay.jpg',
    description:
      'Tranquil hill-framed southern bay dotted with Breakfast Island, Honeymoon Island, and Bird Island amid crystal-clear waters.',
  },
  {
    id: 3,
    name: 'Barkul & Balugaon',
    sector: 'Western Shore · Khordha',
    bestTime: 'Oct – Mar',
    image: '/images/gallery/balugaon-chilika.jpg',
    description:
      'Scenic western gateway featuring OTDC Panthanivas viewpoints, traditional boatyards, bustling fish markets, and sunset jetties.',
  },
];

const RevealBlock = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    return typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (visible || !ref.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const AboutChilikaSection = ({ compactAction = true }) => {
  return (
    <section
      id="about-chilika"
      className="relative py-16 sm:py-24 overflow-hidden bg-gradient-to-b from-white via-lagoon-50/35 to-slate-50 border-t border-slate-200/70"
    >
      {/* Subtle nature-inspired ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-teal-200/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-32 w-80 h-80 rounded-full bg-lagoon-200/20 blur-3xl"
      />

      <Container className="relative z-10 space-y-16 sm:space-y-20">
        {/* 1. Introduction + Real Photograph Collage */}
        <RevealBlock>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lagoon-50 border border-lagoon-200 text-lagoon-800 text-xs font-semibold shadow-xs">
                <Waves className="w-3.5 h-3.5 text-lagoon-600" />
                <span>About Chilika · Ramsar Wetland of Odisha</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.14]">
                Asia’s Largest Brackish Lagoon &amp; Living Sanctuary
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Stretching across Odisha’s coastal plains in <strong className="text-slate-800">Puri, Khordha, and Ganjam</strong> districts,
                <strong className="text-slate-800"> Chilika Lake</strong> is the largest brackish water lagoon in Asia and the second largest coastal lagoon in the world. Fed by tributaries of the Mahanadi delta in the north and linked to the Bay of Bengal through a dynamic outer channel, its waters shift gracefully from fresh to marine across four distinct ecological zones.
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                More than a scenic pear-shaped expanse of islands and sandbars, Chilika is a vital life-support system—sheltering endangered Irrawaddy dolphins, welcoming over a million migratory birds each winter, and sustaining more than 200,000 traditional fisherfolk.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {compactAction && (
                  <Link to="/about">
                    <Button size="md" className="shadow-md shadow-lagoon-700/15">
                      <span>Explore Full Chilika Story</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                )}
                <Link to="/explore">
                  <Button variant="outline" size="md" className="border-lagoon-300 text-lagoon-800 hover:bg-lagoon-50">
                    <Compass className="w-4 h-4 mr-2 text-lagoon-600" />
                    <span>Wildlife &amp; Destinations</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Real Photography Mosaic */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-stretch">
                <div className="sm:col-span-7 group relative rounded-3xl overflow-hidden shadow-lg border border-white/80 min-h-[240px] sm:min-h-[340px]">
                  <img
                    src="/images/gallery/chilika-panorama.jpg"
                    alt="Panoramic view of Chilika Lagoon waters and distant hills"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-teal-200 mb-0.5">
                      Coastal Odisha
                    </span>
                    <p className="text-xs sm:text-sm font-semibold leading-snug">
                      Four Ecological Sectors: Northern, Central, Southern &amp; Outer Channel
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
                  <div className="group relative flex-1 rounded-3xl overflow-hidden shadow-md border border-white/80 min-h-[125px] sm:min-h-[162px]">
                    <img
                      src="/images/gallery/chilika-dawn.jpg"
                      alt="Traditional fishing boats at dawn on Chilika Lake"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 text-[11px] font-semibold text-white">
                      Dawn Fishing Fleet
                    </span>
                  </div>

                  <div className="group relative flex-1 rounded-3xl overflow-hidden shadow-md border border-white/80 min-h-[125px] sm:min-h-[162px]">
                    <img
                      src="/images/gallery/chilika-dusk-boats.jpg"
                      alt="Boats against the Eastern Ghats at twilight on Chilika"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 text-[11px] font-semibold text-white">
                      Eastern Ghats Horizon
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* 2. Attractive Lagoon Statistics */}
        <RevealBlock delay={80}>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {CHILIKA_STATS.map((stat) => (
              <div
                key={stat.label}
                className="group bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div
                  className={`inline-flex px-2.5 py-1 rounded-xl border text-lg sm:text-xl font-extrabold tracking-tight mb-2 ${stat.accent}`}
                >
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">
                  {stat.label}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  {stat.detail}
                </p>
              </div>
            ))}
          </div>
        </RevealBlock>

        {/* 3. History & Modern Conservation Timeline */}
        <RevealBlock delay={100}>
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7 space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lagoon-700">
                  <History className="w-4 h-4 text-lagoon-600" />
                  <span>Geological &amp; Conservation History</span>
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                  From Ancient Kalinga Shores to Global Wetland Revival
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Born from millennia of river silt and ocean currents, Chilika served ancient maritime traders, weathered severe ecological degradation in the late 20th century, and achieved one of the world’s most celebrated science-driven wetland recoveries.
                </p>
              </div>

              <div className="lg:col-span-5 flex lg:justify-end">
                <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-lagoon-800 to-teal-700 text-white shadow-md">
                  <Award className="w-6 h-6 text-amber-300 shrink-0" />
                  <div className="text-xs">
                    <span className="font-bold block">Ramsar Conservation Award (2002)</span>
                    <span className="text-lagoon-100">First Asian wetland removed from Montreux Record</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modern Responsive Timeline */}
            <div className="relative pl-8 sm:pl-9 md:pl-0">
              {/* Vertical spine: left on mobile, center on md+ */}
              <div
                aria-hidden="true"
                className="absolute left-3 sm:left-3.5 md:left-1/2 top-2 bottom-2 w-0.5 md:-translate-x-1/2 bg-gradient-to-b from-lagoon-300 via-teal-500 to-emerald-400"
              />

              <div className="space-y-6 sm:space-y-8">
                {TIMELINE_EVENTS.map((item, idx) => {
                  const isLeft = idx % 2 === 0;
                  return (
                    <div
                      key={item.era}
                      className={`relative md:flex md:items-center ${
                        isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                      }`}
                    >
                      {/* Center / Left Dot */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[27px] sm:-left-[29px] md:left-1/2 top-6 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-lagoon-600 shadow-sm ring-4 ring-lagoon-100 z-10"
                      />

                      <div className={`md:w-1/2 ${isLeft ? 'md:pr-10' : 'md:pl-10'}`}>
                        <div className="group bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/85 shadow-sm hover:shadow-lg hover:border-lagoon-300 transition-all duration-300">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-lagoon-700 bg-lagoon-50 px-2.5 py-1 rounded-lg border border-lagoon-100">
                              <Calendar className="w-3.5 h-3.5 text-lagoon-600" />
                              {item.era}
                            </span>
                            <Badge tone={item.tone} size="sm">
                              {item.tag}
                            </Badge>
                          </div>
                          <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-lagoon-800 transition-colors">
                            {item.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="hidden md:block md:w-1/2" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* 4. Biodiversity & Wildlife */}
        <RevealBlock delay={100}>
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  <span>Biodiversity &amp; Wildlife</span>
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                  A Living Mosaic of Dolphins, Flyway Birds &amp; Aquatic Life
                </h3>
                <p className="text-sm sm:text-base text-slate-600">
                  Spanning freshwater marshes, brackish islands, and tidal seagrass beds, Chilika supports extraordinary biodiversity rarely matched anywhere in South Asia.
                </p>
              </div>
              <Link to="/explore">
                <Button variant="outline" size="sm" className="border-lagoon-300 text-lagoon-800 hover:bg-lagoon-50">
                  <Bird className="w-4 h-4 mr-2 text-lagoon-600" />
                  <span>Browse Species Profiles</span>
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {BIODIVERSITY_HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col sm:flex-row"
                >
                  <div className="sm:w-2/5 h-52 sm:h-auto relative overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className={`w-full h-full object-cover ${item.imagePos} group-hover:scale-105 transition-transform duration-700`}
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-md text-white text-[10px] font-semibold">
                      {item.stat}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                          {item.category}
                        </span>
                        <span className="text-[11px] italic text-slate-400">
                          {item.scientific}
                        </span>
                      </div>
                      <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-lagoon-700 transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-lagoon-700 font-semibold">
                      <Fish className="w-3.5 h-3.5" />
                      <span>Protected Ramsar Ecosystem</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </RevealBlock>

        {/* 5. Cultural Importance */}
        <RevealBlock delay={100}>
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 relative group rounded-2xl overflow-hidden h-72 sm:h-96 shadow-md">
                <img
                  src="/images/gallery/kalijai-temple.jpg"
                  alt="Maa Kalijai Island Temple on Chilika Lagoon"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-semibold">
                    <Sparkles className="w-3 h-3" />
                    Spiritual &amp; Maritime Heart
                  </span>
                  <h4 className="text-base sm:text-lg font-bold">
                    Maa Kalijai Shrine &amp; Lagoon Heritage
                  </h4>
                  <p className="text-xs text-slate-200">
                    A sacred beacon for generations of Chilika boatmen and coastal families.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lagoon-700">
                    <Landmark className="w-4 h-4 text-lagoon-600" />
                    <span>Cultural Importance</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                    Sacred Traditions, Maritime Lore &amp; Living Fisher Culture
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Chilika is woven deeply into Odisha’s spiritual and cultural fabric—immortalized in the lyrical poetry of Gopabandhu Das and Radhanath Ray, and kept alive through vibrant seasonal festivals along its islands and shores.
                  </p>
                </div>

                <div className="space-y-4">
                  {CULTURAL_PILLARS.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={pillar.title}
                        className="flex items-start gap-4 p-4 rounded-2xl bg-lagoon-50/50 border border-lagoon-100 hover:bg-lagoon-50 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-xl bg-white border border-lagoon-200/80 text-lagoon-700 flex items-center justify-center shrink-0 shadow-xs">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm sm:text-base font-bold text-slate-900">
                            {pillar.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* 6. Famous Destinations */}
        <RevealBlock delay={100}>
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-lagoon-700">
                  <MapPin className="w-4 h-4 text-lagoon-600" />
                  <span>Famous Destinations</span>
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
                  Iconic Shores, Islands &amp; Sanctuaries to Experience
                </h3>
                <p className="text-sm sm:text-base text-slate-600">
                  Explore Chilika responsibly with certified local boatmen, eco-guides, and low-impact viewpoints.
                </p>
              </div>
              <Link to="/explore?tab=places">
                <Button variant="outline" size="sm" className="border-lagoon-300 text-lagoon-800 hover:bg-lagoon-50">
                  <span>All Destinations</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FAMOUS_DESTINATIONS.map((place) => (
                <Link
                  key={place.id}
                  to={`/explore/places/${place.id}`}
                  className="group bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={place.image}
                      alt={place.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-lagoon-800 text-[10px] font-bold">
                        {place.sector}
                      </span>
                    </div>
                    <div className="absolute bottom-3 right-3">
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-sm text-white text-[10px] font-medium">
                        Best: {place.bestTime}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-lagoon-700 transition-colors">
                        {place.name}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {place.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-lagoon-700">
                      <span>View coordinates &amp; tips</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </RevealBlock>
      </Container>
    </section>
  );
};

export default AboutChilikaSection;
