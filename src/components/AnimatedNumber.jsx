import { useEffect, useState } from 'react';

const AnimatedNumber = ({ value, duration = 600 }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    let start = null;
    const initial = display;
    const delta = value - initial;

    if (delta === 0) return undefined;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      setDisplay(Math.round(initial + delta * progress));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    const frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span>{display}</span>;
};

export default AnimatedNumber;
