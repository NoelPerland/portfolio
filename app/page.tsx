import { homeMarkup } from "./home-markup";
import OriginalTheme from "./original-theme";
import "./exhibition.css";

export default function Home() {
  return <>
    <OriginalTheme />
    <noscript><style>{`.original-portfolio .theme-toggle{display:none}`}</style></noscript>
    <div className="original-portfolio" dangerouslySetInnerHTML={{ __html: homeMarkup }} />
    <div id="orbit-scene" aria-hidden="true" hidden>
      <div className="orbit-nebula" />
      <div className="orbit-tunnel" />
      <div className="orbit-earth" />
      <div className="orbit-reentry" />
    </div>
    <div id="orbit-status" className="orbit-status" role="status" />
  </>;
}
