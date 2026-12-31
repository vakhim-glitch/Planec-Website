export const HERO_SLIDES = [
  {
    id: 'video-surveillance',
    brandLabel: 'tyco | ILLUSTRA',
    title: 'Video Surveillance',
    titleKh: 'ប្រព័ន្ធកាមេរ៉ាសុវត្ថិភាព',
    subtitle: 'Clear visibility across your site',
    subtitleKh: 'ការត្រួតពិនិត្យច្បាស់លាស់គ្រប់ទីតាំងរបស់អ្នក',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/shop?category=Network%20Security%20%26%20Access%20Control',
    image: '/assets/aistudio/image_5bba3283.png',
    alt: 'tyco | ILLUSTRA Video Surveillance — Clear visibility across your site',
    ctaBox: {
      left: 6.45,
      top: 72.1,
      width: 16.45,
      height: 15.6,
      fontCqw: 1.24,
    },
    mobileFraming: {
      objectPosition: '91% 50%',
      scale: 1,
      origin: 'center center',
    },
  },
  {
    id: 'structured-cabling-system',
    brandLabel: 'SIEMON | Nexans',
    title: 'Structured Cabling System',
    titleKh: 'ប្រព័ន្ធខ្សែកាបរចនាសម្ព័ន្ធ',
    subtitle: 'Reliable data infrastructure',
    subtitleKh: 'ហេដ្ឋារចនាសម្ព័ន្ធទិន្នន័យដែលអាចទុកចិត្តបាន',
    ctaLabel: 'Learn more',
    ctaLabelKh: 'ស្វែងយល់បន្ថែម',
    ctaPath: '/shop?category=Structured%20Cabling%20Systems',
    image: '/assets/aistudio/image_6ca4de5a.png',
    alt: 'SIEMON | Nexans Structured Cabling System — Reliable data infrastructure',
    ctaBox: {
      left: 4.0,
      top: 63.7,
      width: 13.4,
      height: 13.7,
      fontCqw: 1.18,
    },
    mobileFraming: {
      objectPosition: '96% 50%',
      scale: 1,
      origin: 'center center',
    },
  },
  {
    id: 'it-networking-system',
    brandLabel: 'PLANET',
    title: 'IT Networking System',
    titleKh: 'ប្រព័ន្ធបណ្តាញព័ត៌មានវិទ្យា',
    subtitle: 'Powering the digital enterprise',
    subtitleKh: 'ជំរុញថាមពលដល់សហគ្រាសឌីជីថល',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/shop?category=LAN%20Switches',
    image: '/assets/aistudio/image_3eedd798.png',
    alt: 'PLANET IT Networking System — Powering the digital enterprise',
    ctaBox: {
      left: 4.6,
      top: 71.2,
      width: 16.42,
      height: 15.6,
      fontCqw: 1.24,
    },
    mobileFraming: {
      objectPosition: '89% 50%',
      scale: 1,
      origin: 'center center',
    },
  },
  {
    id: 'fire-alarm-system',
    brandLabel: 'Simplex',
    title: 'Fire Alarm System',
    titleKh: 'ប្រព័ន្ធសញ្ញាអគ្គិភ័យ',
    subtitle: 'Intelligent life safety solutions',
    subtitleKh: 'ដំណោះស្រាយសុវត្ថិភាពអាយុជីវិតឆ្លាតវៃ',
    ctaLabel: 'Explore solutions',
    ctaLabelKh: 'ស្វែងយល់ដំណោះស្រាយ',
    ctaPath: '/products/fire-alarm',
    image: '/assets/aistudio/image_f48fb605.png',
    alt: 'Simplex Fire Alarm System — Intelligent life safety solutions',
    ctaBox: {
      left: 6.7,
      top: 71.85,
      width: 16.08,
      height: 15.6,
      fontCqw: 1.22,
    },
    mobileFraming: {
      objectPosition: '81.5% 50%',
      scale: 1,
      origin: 'center center',
    },
  },
  {
    id: 'professional-network-tester',
    brandLabel: 'optimize! softing',
    title: 'Professional Network Tester',
    titleKh: 'ឧបករណ៍វាស់ស្ទង់បណ្តាញវិជ្ជាជីវៈ',
    subtitle: 'Cable certification and verification',
    subtitleKh: 'ការបញ្ជាក់ស្តង់ដារ និងផ្ទៀងផ្ទាត់ខ្សែកាប',
    ctaLabel: 'Learn more',
    ctaLabelKh: 'ស្វែងយល់បន្ថែម',
    ctaPath: '/shop?category=Professional%20Tools%20Tester',
    image: '/assets/aistudio/image_35673cd0.png',
    alt: 'Softing Professional Network Tester — Cable certification and verification',
    ctaBox: {
      left: 5.74,
      top: 64.45,
      width: 12.28,
      height: 15.6,
      fontCqw: 1.2,
    },
    mobileFraming: {
      objectPosition: '100% 50%',
      scale: 1.14,
      origin: 'right center',
    },
  },
];

export function getHeroCtaStyle(ctaBox) {
  return {
    left: `${ctaBox.left}%`,
    top: `${ctaBox.top}%`,
    width: `${ctaBox.width}%`,
    height: `${ctaBox.height}%`,
    '--hero-cta-font': `${ctaBox.fontCqw}cqw`,
  };
}

export function getMobileHeroImageStyle(framing = {}) {
  const objectPosition = framing?.objectPosition || '85% 50%';
  const scale = Number(framing?.scale) || 1;
  const origin = framing?.origin || 'center center';
  const style = {
    objectPosition,
  };
  if (scale !== 1) {
    style.transform = `scale(${scale})`;
    style.transformOrigin = origin;
  }
  return style;
}
