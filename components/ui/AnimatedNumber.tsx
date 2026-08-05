import { useEffect, useRef, useState } from 'react';
import { Text, TextStyle } from 'react-native';

/**
 * Tweens from the previously displayed value to `value` whenever it
 * changes (mount included, animating up from 0) — plain requestAnimationFrame,
 * no Reanimated needed for a handful of dashboard numbers.
 */
export function AnimatedNumber({
  value,
  formatter,
  duration = 700,
  style,
  numberOfLines,
}: {
  value: number;
  formatter: (n: number) => string;
  duration?: number;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
}) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    const start = Date.now();
    let raf: number;

    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <Text style={style} numberOfLines={numberOfLines} adjustsFontSizeToFit>
      {formatter(display)}
    </Text>
  );
}
