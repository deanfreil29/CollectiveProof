import type { ReactNode } from "react";

import { challengePhoto } from "@/components/mission-art";
import { Photo } from "@/components/photo";
import { MiniGauges } from "@/components/score-gauges";
import type { GaugeView } from "@/lib/reviews/present";

const walkPhoto = challengePhoto("30-minute-daily-walk");

const communityGauges: GaugeView[] = [
  { label: "Science grade", value: "A", place: 0.88, worseZone: false, low: "D", high: "A" },
  { label: "Science outcome", value: "BP: ↓4 to ↓5 mmHg", place: 0.72, worseZone: true, low: "Worse", high: "Better" },
  { label: "Community grade", value: "No ratings yet", place: null, worseZone: false, low: "1", high: "5" },
  { label: "Community outcome", value: "↓4/↓2 mmHg", place: 0.32, worseZone: true, low: "Worse", high: "Better" },
];

export function ProofBoardPrivacyExplain({ optOut }: { optOut: ReactNode }) {
  return (
    <div className="privacy-explain">
      <p>
        The Proof Board leaderboard is a named ranking. Other people can see your username and point
        score. They cannot see your badges or lab values there.
      </p>
      <p>{optOut}</p>
      <p>
        That does not opt you out of community challenge outcomes. When you share a reading, it still
        counts in the group number for a challenge. That number has no name on it. We do not show your
        personal results to other people.
      </p>
      <figure className="privacy-figure">
        <figcaption>
          <strong>Proof Board</strong>
          Other people see a username and points. This is what you leave if you opt out.
        </figcaption>
        <div className="leader-card privacy-board" aria-hidden="true">
          <p className="privacy-board-title">Leader board</p>
          <ol className="leader-list">
            <li className="privacy-you">
              <span className="leader-place">1</span>
              <span className="leader-person">
                <strong>your_username</strong>
                <span>61 points</span>
              </span>
            </li>
            <li>
              <span className="leader-place">2</span>
              <span className="leader-person">
                <strong>jordan</strong>
                <span>10 points</span>
              </span>
            </li>
            <li>
              <span className="leader-place">3</span>
              <span className="leader-person">
                <strong>sam</strong>
                <span>8 points</span>
              </span>
            </li>
          </ol>
        </div>
        <p className="privacy-note">The highlighted row is a name on the board. Opting out removes it.</p>
      </figure>
      <figure className="privacy-figure">
        <figcaption>
          <strong>Community outcome</strong>
          Group effect for a challenge. No username, and not your personal result.
        </figcaption>
        <div className="review-row privacy-community" aria-hidden="true">
          <span className="review-photo">
            <span className="review-photo-media" aria-hidden="true">
              {walkPhoto ? <Photo src={walkPhoto.src} alt="" /> : null}
            </span>
            <span className="proof-rank">1</span>
          </span>
          <span className="review-name">
            <strong>30-Minute Daily Walk</strong>
            <span className="badge-row">
              <span className="badge">Lifestyle</span>
            </span>
          </span>
          <MiniGauges gauges={communityGauges} />
        </div>
        <p className="privacy-note">
          Community outcome is the boxed group number. Shared readings feed that total. We never attach
          your name or your own numbers to it.
        </p>
      </figure>
    </div>
  );
}
