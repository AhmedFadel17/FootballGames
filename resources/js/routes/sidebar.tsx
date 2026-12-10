import { SidebarRoute } from "@/types/ui";
import {
  FaTrophy,
  FaUsers,
  FaShieldAlt,
  FaUserCog,
  FaCalendarAlt,
  FaMagic,
  FaFlag,
  FaGlobeAfrica,
  FaHome,
  FaFlask,
  FaBox,
  FaBoxOpen,
  FaCalendarCheck,
  FaIdCard,
  FaDice,
  FaRobot,
  FaMobileAlt,
  FaBell
} from "react-icons/fa";
import { BiWorld } from "react-icons/bi";
import { SiSecurityscorecard } from "react-icons/si";
import { IoGameController } from "react-icons/io5";
import { BsFillGrid3X3GapFill, BsUiChecksGrid, BsListTask } from "react-icons/bs";
import { PiPathFill } from "react-icons/pi";

// =============================
// USER SIDEBAR ROUTES
// =============================
export const SidebarUserRoutes: SidebarRoute[] = [
  {
    path: "/dashboard",
    label: "nav.home",
    icon: <FaHome size={18} />,
  },
  {
    path: "/games/bingo-football",
    label: "nav.bingo",
    icon: <BsFillGrid3X3GapFill size={18} />,
  },
  {
    path: "/games/player-career",
    label: "nav.careerPath",
    icon: <PiPathFill size={18} />,
  },
  {
    path: "/games/football-grid",
    label: "nav.grid",
    icon: <BsUiChecksGrid size={18} />,
  },
  {
    path: "/games/top-list",
    label: "nav.topList",
    icon: <BsListTask size={18} />,
  },
  {
    path: "/store",
    label: "nav.shop",
    icon: <FaBoxOpen size={18} />,
  },
  {
    path: "/my-team",
    label: "nav.myTeam",
    icon: <FaUsers size={18} />,
  },
];

// =============================
// ADMIN SIDEBAR ROUTES
// =============================
export const SidebarAdminRoutes: SidebarRoute[] = [
  {
    path: "/dashboard",
    label: "nav.home",
    icon: <FaHome size={18} />,
  },
  {
    label: "nav.games",
    path: "dashboard/admin/games",
    icon: <IoGameController size={18} />,
  },
  {
    path: "#",
    label: "nav.core",
    icon: <SiSecurityscorecard size={18} />,
    subItems: [
      {
        path: "dashboard/admin/seasons",
        label: "nav.seasons",
        icon: <FaCalendarAlt size={18} />,
      },
      {
        path: "dashboard/admin/competitions",
        label: "nav.competitions",
        icon: <FaTrophy size={18} />,
      },
      {
        path: "dashboard/admin/teams",
        label: "nav.teams",
        icon: <FaShieldAlt size={18} />,
      },
      {
        path: "dashboard/admin/players",
        label: "nav.players",
        icon: <FaUsers size={18} />,
      },
      {
        path: "dashboard/admin/managers",
        label: "nav.managers",
        icon: <FaUserCog size={18} />,
      },
      {
        path: "dashboard/admin/scraper",
        label: "nav.scraperHub",
        icon: <FaRobot size={18} />,
      },
    ]
  },
  {
    path: "#",
    label: "nav.areas",
    icon: <BiWorld size={18} />,
    subItems: [
      {
        path: "dashboard/admin/continents",
        label: "nav.continents",
        icon: <FaGlobeAfrica size={18} />,
      },
      {
        path: "dashboard/admin/countries",
        label: "nav.countries",
        icon: <FaFlag size={18} />,
      }
    ]
  },
  {
    path: "#",
    label: "nav.packs",
    icon: <FaBox size={18} />,
    subItems: [
      {
        path: "dashboard/admin/packs",
        label: "nav.packs",
        icon: <FaBoxOpen size={18} />,
      },
      {
        path: "dashboard/admin/events",
        label: "nav.events",
        icon: <FaCalendarCheck size={18} />,
      },
      {
        path: "dashboard/admin/player-cards",
        label: "nav.playerCards",
        icon: <FaIdCard size={18} />,
      },
      {
        path: "dashboard/admin/pack-drop-rules",
        label: "nav.dropRules",
        icon: <FaDice size={18} />,
      },
      {
        path: "dashboard/admin/powerups",
        label: "nav.powerups",
        icon: <FaFlask size={18} />,
      },
      {
        path: "dashboard/admin/cosmetics",
        label: "nav.cosmetics",
        icon: <FaMagic size={18} />,
      }
    ]
  },
  {
    path: "/dashboard/admin/app-versions",
    label: "nav.appVersions",
    icon: <FaMobileAlt size={18} />,
  },
  {
    path: "/dashboard/admin/notifications",
    label: "nav.pushNotifications",
    icon: <FaBell size={18} />,
  },
];
