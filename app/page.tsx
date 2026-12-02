import { homeMarkup } from "./home-markup";
import OriginalTheme from "./original-theme";
import "./exhibition.css";

export default function Home() {
  return <>

    <OriginalTheme />
    <noscript><style>{`.original-portfolio .theme-toggle{display:none}`}</style></noscript>
    <div className="original-portfolio" dangerouslySetInnerHTML={{ __html: homeMarkup }} />
  </>;
}
