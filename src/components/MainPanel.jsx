import DecorGraphic from './DecorGraphic';
import ContentCard from './ContentCard';
import TvScreenClip from './TvScreenClip';

export default function MainPanel({ cards }) {
  return (
    <main className="main-panel">
      <TvScreenClip />
      {/* <DecorGraphic /> */}
      <div className="tv-screen-shell">
        <div className="tv-screen">
          <div className="tv-screen__inner">
            {cards.map((card) => (
              <ContentCard key={card.title} {...card} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
