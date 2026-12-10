import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaRegQuestionCircle, FaClipboardList, FaUserFriends, FaShieldAlt } from "react-icons/fa";

export const footerData = {
  description: "common.footerDescription",

  links: [
    {
      title: "nav.games",
      icon: FaClipboardList,
      links: [
        { title: 'nav.bingo', path: '/games/bingo-football' },
        { title: 'nav.topList', path: '/games/top-list' },
      ]
    },
    {
      title: "nav.quickLinks",
      icon: FaUserFriends,
      links: [
        { title: 'common.dashboard', path: '/dashboard' },
        { title: 'common.register', path: '/signup' },
        { title: 'nav.aboutUs', path: '/how-to-play' },
      ]
    },
    {
      title: "nav.support",
      icon: FaRegQuestionCircle,
      links: [
        { title: 'nav.faq', path: '/contact' },
        { title: 'nav.contactUs', path: '/contact' },
        { title: 'nav.helpCenter', path: '/contact' },
      ]
    },
    {
      title: "nav.legal",
      icon: FaShieldAlt,
      links: [
        { title: 'nav.privacyPolicy', path: '/privacy' },
        { title: 'nav.termsOfService', path: '/terms' },
        { title: 'nav.cookies', path: '/privacy' },
      ]
    }
  ],

  social: [
    { title: 'Facebook', path: 'https://facebook.com/footabllgames', icon: FaFacebookF },
    { title: 'Instagram', path: 'https://instagram.com/footabllgames', icon: FaInstagram },
    { title: 'Twitter', path: 'https://twitter.com/footabllgames', icon: FaTwitter },
    { title: 'YouTube', path: 'https://youtube.com/footabllgames', icon: FaYoutube },
  ],
  copyright: `© ${new Date().getFullYear()} FootballGames.`,

  legal: [
    { title: 'nav.privacyPolicy', path: '/privacy' },
    { title: 'nav.termsOfService', path: '/terms' },
    { title: 'nav.cookiePolicy', path: '/privacy' },
  ]
};
