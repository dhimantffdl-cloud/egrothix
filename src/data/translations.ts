export type Language = 'en' | 'hi';

export const TRANSLATIONS: Record<
  Language,
  {
    nav: {
      home: string;
      about: string;
      services: string;
      portfolio: string;
      pricing: string;
      contact: string;
      login: string;
      dashboard: string;
      admin: string;
      letsGrow: string;
    };
    hero: {
      headline: string;
      subheadline: string;
      primaryCta: string;
      secondaryCta: string;
    };
    trust: {
      headline: string;
      body: string;
    };
    sections: {
      servicesTitle: string;
      servicesSubtitle: string;
      whyTitle: string;
      whySubtitle: string;
      processTitle: string;
      processSubtitle: string;
      portfolioTitle: string;
      portfolioSubtitle: string;
      testimonialsTitle: string;
      testimonialsSubtitle: string;
      finalCtaTitle: string;
      finalCtaBody: string;
      finalCtaButton: string;
    };
    thankYou: {
      headline: string;
      subheadline: string;
      returnHome: string;
      whatsappCta: string;
      callbackCta: string;
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      portfolio: 'Portfolio',
      pricing: 'Pricing',
      contact: 'Contact',
      login: 'Login',
      dashboard: 'Dashboard',
      admin: 'Admin',
      letsGrow: "Let's Grow",
    },
    hero: {
      headline: 'Your Growth Engine.',
      subheadline:
        'We turn ideas into impactful digital experiences. From strategy and creativity to performance and growth, EGrothix helps brands move forward.',
      primaryCta: "Let's Grow",
      secondaryCta: 'Explore Our Services',
    },
    trust: {
      headline: 'More Than Marketing. A Growth Partnership.',
      body: 'EGrothix combines strategic clarity, refined creative direction, and modern web technology to build durable digital momentum for ambitious brands.',
    },
    sections: {
      servicesTitle: 'Capabilities Built for Measurable Growth',
      servicesSubtitle:
        'Eight integrated disciplines spanning search, social, paid media, web engineering, and brand identity.',
      whyTitle: 'Built Around Your Growth.',
      whySubtitle:
        'We operate as an extension of your leadership team—focused on commercial outcomes rather than vanity metrics.',
      processTitle: 'Our Process',
      processSubtitle: 'A disciplined six-stage methodology from initial discovery to compounding scale.',
      portfolioTitle: 'Selected Work & Demonstration Case Studies',
      portfolioSubtitle:
        'Explore how we structure brand identities, digital flagships, and performance funnels. Demonstration projects are clearly labelled.',
      testimonialsTitle: 'Client Perspectives',
      testimonialsSubtitle: 'Verified feedback from partners who have worked with EGrothix.',
      finalCtaTitle: 'Ready to Build Something Bigger?',
      finalCtaBody: "Let's turn your next big idea into measurable growth.",
      finalCtaButton: 'Start Your Project',
    },
    thankYou: {
      headline: 'Thank You for Choosing EGrothix.',
      subheadline: 'Your growth journey starts here. Our team will connect with you soon.',
      returnHome: 'Return Home',
      whatsappCta: 'Chat on WhatsApp',
      callbackCta: 'Request a Callback',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      about: 'हमारे बारे में',
      services: 'सेवाएं',
      portfolio: 'पोर्टफोलियो',
      pricing: 'पैकेज',
      contact: 'संपर्क',
      login: 'लॉगिन',
      dashboard: 'डैशबोर्ड',
      admin: 'एडमिन',
      letsGrow: 'आगे बढ़ें',
    },
    hero: {
      headline: 'आपका ग्रोथ इंजन।',
      subheadline:
        'हम विचारों को प्रभावशाली डिजिटल अनुभवों में बदलते हैं। रणनीति और रचनात्मकता से लेकर प्रदर्शन और विकास तक, EGrothix ब्रांड्स को आगे बढ़ने में मदद करता है।',
      primaryCta: 'आगे बढ़ें',
      secondaryCta: 'हमारी सेवाएं देखें',
    },
    trust: {
      headline: 'सिर्फ मार्केटिंग नहीं। विकास की साझेदारी।',
      body: 'EGrothix महत्वाकांक्षी ब्रांड्स के लिए स्थायी डिजिटल गति बनाने हेतु रणनीतिक स्पष्टता, रचनात्मक निर्देशन और आधुनिक वेब तकनीक को जोड़ता है।',
    },
    sections: {
      servicesTitle: 'मापने योग्य विकास के लिए हमारी क्षमताएं',
      servicesSubtitle: 'सर्च, सोशल मीडिया, पेड मीडिया, वेब इंजीनियरिंग और ब्रांड पहचान की आठ एकीकृत सेवाएं।',
      whyTitle: 'आपके विकास के इर्द-गिर्द निर्मित।',
      whySubtitle: 'हम आपकी लीडरशिप टीम के विस्तार के रूप में काम करते हैं—व्यावसायिक परिणामों पर केंद्रित।',
      processTitle: 'हमारी प्रक्रिया',
      processSubtitle: 'प्रारंभिक खोज से लेकर निरंतर विकास तक छह-चरणीय कार्यप्रणाली।',
      portfolioTitle: 'चयनित कार्य और डेमो केस स्टडीज़',
      portfolioSubtitle: 'जानें कि हम ब्रांड पहचान और डिजिटल फ़नल कैसे तैयार करते हैं।',
      testimonialsTitle: 'ग्राहक अनुभव',
      testimonialsSubtitle: 'EGrothix के साथ काम करने वाले भागीदारों की सत्यापित प्रतिक्रिया।',
      finalCtaTitle: 'कुछ बड़ा बनाने के लिए तैयार हैं?',
      finalCtaBody: 'आइए आपके अगले बड़े विचार को मापने योग्य विकास में बदलें।',
      finalCtaButton: 'अपना प्रोजेक्ट शुरू करें',
    },
    thankYou: {
      headline: 'EGrothix को चुनने के लिए धन्यवाद।',
      subheadline: 'आपकी विकास यात्रा यहाँ से शुरू होती है। हमारी टीम शीघ्र ही आपसे संपर्क करेगी।',
      returnHome: 'होम पर लौटें',
      whatsappCta: 'WhatsApp पर बात करें',
      callbackCta: 'कॉल बैक का अनुरोध करें',
    },
  },
};
