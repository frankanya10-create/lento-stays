import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const questions = [
  {
    id: "landscape",
    title: "What are you longing to look at?",
    note: "Start with the view you want to wake up to.",
    choices: [
      { id: "water", title: "Water and a far horizon", detail: "Salt air, a lake edge, a blue line." },
      { id: "green", title: "A path under the leaves", detail: "Garden shade, woodland, soft green." },
      { id: "highlands", title: "A sky with room in it", detail: "Mountain light and weather moving through." },
      { id: "offgrid", title: "Somewhere that feels away", detail: "A quiet room and a little distance." }
    ]
  },
  {
    id: "pace",
    title: "How should the day take shape?",
    note: "There is no best answer. Only the pace that feels like yours.",
    choices: [
      { id: "wander", title: "A walk without a finish time", detail: "Take the longer path and turn when it feels right." },
      { id: "nestle", title: "Mostly close to home", detail: "A window seat can be the whole plan." },
      { id: "taste", title: "One good meal in the middle", detail: "Give lunch enough time to become the day." },
      { id: "weather", title: "Let the weather decide", detail: "A small plan, ready to change shape." }
    ]
  },
  {
    id: "company",
    title: "Who is coming along?",
    note: "This helps set the tone of your small field guide.",
    choices: [
      { id: "solo", title: "Just me", detail: "A little room to hear your own thoughts." },
      { id: "two", title: "Two, with space to spare", detail: "An easy pace shared between two." },
      { id: "few", title: "A few good people", detail: "Time together, with room to wander apart." },
      { id: "open", title: "I will see when I get there", detail: "Keep the edges of the plan open." }
    ]
  }
];

const paceWords = {
  wander: /walk|wander|path|trail|shore|coast|scenic|hike|shoreline|lane/i,
  nestle: /quiet|room|cabin|still|reader|warm|window|slow morning|retreat|restful/i,
  taste: /lunch|meal|food|harbor|village|town|street|market|courtyard|dinner/i,
  weather: /weather|cloud|sky|light|season|wind|rain|mountain|island/i
};

const landscapeLanguage = {
  water: "Sea air and a wide horizon set the scene.",
  green: "A softer green edge sets the scene.",
  highlands: "A long view and changing light set the scene.",
  offgrid: "A little distance from the usual rhythm sets the scene."
};

function rankStays(stays, answers) {
  const selectedPace = answers.pace;
  const selectedCompany = answers.company;
  return stays
    .map((stay, originalIndex) => {
      const text = [stay.pace, stay.idealFor, stay.copy, stay.tagline, stay.title, stay.category].join(" ");
      let score = stay.categoryKey === answers.landscape ? 10 : 0;
      if (selectedPace && paceWords[selectedPace].test(text)) score += 4;
      if (selectedCompany === "two" && /two-person|for two|couple|pair/i.test(text)) score += 2;
      if (selectedCompany === "solo" && /quiet|reader|mindful|slow mornings|room to yourself/i.test(text)) score += 2;
      if (selectedCompany === "few" && /family|friends|group|gather|company/i.test(text)) score += 2;
      return { stay, score, originalIndex };
    })
    .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex)
    .map(item => item.stay);
}

function Arrow() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10h12M10.5 4.5 16 10l-5.5 5.5" /></svg>;
}

function MatchFinder({ stays }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const shouldReduce = useReducedMotion();
  const headingRef = useRef(null);
  const motionTime = shouldReduce ? 0 : 0.38;
  const ranked = useMemo(() => rankStays(stays, answers), [stays, answers]);
  const result = ranked[0];
  const selection = (key, value) => {
    setAnswers(current => ({ ...current, [key]: value }));
    setStep(current => current + 1);
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [step]);

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div className="match-finder" aria-label="LENTO place matcher">
      <div className="match-finder__top">
        <span>Your small compass</span>
        {step < questions.length
          ? <span>0{step + 1} <i>/</i> 03</span>
          : <span>Your field note</span>}
      </div>
      <div
        className="match-finder__progress"
        role="progressbar"
        aria-label="Matcher progress"
        aria-valuemin="0"
        aria-valuemax={questions.length}
        aria-valuenow={Math.min(step, questions.length)}
        aria-valuetext={step < questions.length ? "Question " + (step + 1) + " of " + questions.length : "Your match is ready"}
      >
        <motion.span
          animate={{ scaleX: Math.min(step, questions.length) / questions.length }}
          transition={{ duration: motionTime, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step < questions.length ? (
          <motion.section
            key={"question-" + step}
            className="match-finder__step"
            initial={shouldReduce ? { opacity: 0 } : { opacity: 0, x: 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0, x: -18 }}
            transition={{ duration: motionTime, ease: [0.22, 1, 0.36, 1] }}
            aria-labelledby="match-question"
          >
            <h3 id="match-question" ref={headingRef} tabIndex="-1">{questions[step].title}</h3>
            <p className="match-finder__note">{questions[step].note}</p>
            <div className="match-finder__choices" role="group" aria-label={questions[step].title}>
              {questions[step].choices.map((choice, index) => (
                <motion.button
                  className="match-choice"
                  type="button"
                  key={choice.id}
                  aria-pressed={answers[questions[step].id] === choice.id}
                  onClick={() => selection(questions[step].id, choice.id)}
                  initial={shouldReduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: motionTime, delay: shouldReduce ? 0 : index * 0.055, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={shouldReduce ? undefined : { y: -2 }}
                  whileTap={shouldReduce ? undefined : { scale: 0.99 }}
                  layout
                >
                  <span className="match-choice__copy">
                    <strong>{choice.title}</strong>
                    <span>{choice.detail}</span>
                  </span>
                  <span className="match-choice__arrow"><Arrow /></span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        ) : result ? (
          <motion.section
            key="match-result"
            className="match-result"
            initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionTime, ease: [0.22, 1, 0.36, 1] }}
            aria-labelledby="match-result-title"
          >
            <div className="match-result__feature">
              <figure className="match-result__image">
                <motion.img
                  layoutId="match-place-image"
                  src={result.image.replace(/w=\d+/, "w=950").replace(/q=\d+/, "q=80")}
                  alt={result.alt}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>No. {result.number} <span>·</span> {result.category}</figcaption>
              </figure>
              <div className="match-result__copy">
                <p className="match-result__label">A place for your slower side</p>
                <h3 id="match-result-title" ref={headingRef} tabIndex="-1">{result.title}</h3>
                <p className="match-result__location">{result.place}</p>
                <p className="match-result__tagline">{result.tagline}</p>
                <div className="match-result__fit">
                  <span>A note on the fit</span>
                  <p>{landscapeLanguage[answers.landscape]} The day can move at the pace of {questions[1].choices.find(choice => choice.id === answers.pace)?.title.toLowerCase()}.</p>
                </div>
                {result.day?.[0] && (
                  <div className="match-result__first-hour">
                    <span>Your first small moment <i>·</i> {result.day[0][0]}</span>
                    <p>{result.day[0][1]}</p>
                  </div>
                )}
                <div className="match-result__actions">
                  <a className="button button--dark" href={"/places/" + result.slug + "/"}>
                    <span>Open this field guide</span><span className="button__seal"><Arrow /></span>
                  </a>
                  <span className="match-result__rate">Sample €{Number(result.rate).toLocaleString()} / night</span>
                </div>
                <p className="match-result__fine">An imagined stay and sample rate. No availability is checked.</p>
              </div>
            </div>
            {ranked.length > 1 && (
              <div className="match-result__other">
                <span>Two more places to follow</span>
                <ol>
                  {ranked.slice(1, 3).map(stay => (
                    <li key={stay.id}>
                      <a href={"/places/" + stay.slug + "/"}>
                        <span><strong>{stay.title}</strong><small>{stay.place}</small></span>
                        <Arrow />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </motion.section>
        ) : (
          <motion.p key="no-matches" className="match-finder__note">The collection is on its way.</motion.p>
        )}
      </AnimatePresence>

      <div className="match-finder__footer">
        {step > 0 && step < questions.length ? (
          <button type="button" onClick={() => setStep(current => current - 1)} className="match-finder__back">
            <span aria-hidden="true">←</span> Previous question
          </button>
        ) : step === questions.length ? (
          <button type="button" onClick={restart} className="match-finder__back">
            <span aria-hidden="true">↻</span> Start over
          </button>
        ) : (
          <span className="match-finder__footer-note">Three small choices. A slower place to begin.</span>
        )}
        <a href="#stays" className="match-finder__all">See the whole collection <Arrow /></a>
      </div>
    </div>
  );
}

const root = document.getElementById("match-finder-root");
const stays = window.LENTO_STAYS || [];
if (root && stays.length) createRoot(root).render(<MatchFinder stays={stays} />);
