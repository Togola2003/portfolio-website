import type { Lang, NewsContent, VideoContent } from "@/content/types";
import { NewsBubble } from "./NewsBubble";
import { VideoBubble } from "./VideoBubble";
import styles from "./dock.module.css";

/**
 * Bulles flottantes du coin bas droit : « Actualités » au-dessus,
 * « Ma présentation » dessous. Chacune s'active ou se masque dans l'admin.
 */
export function FloatingDock({ video, news, lang }: { video: VideoContent; news: NewsContent; lang: Lang }) {
  if (!video.enabled && !news.enabled) return null;
  return (
    <div className={styles.dock}>
      {news.enabled && <NewsBubble news={news} lang={lang} />}
      {video.enabled && <VideoBubble video={video} lang={lang} />}
    </div>
  );
}
