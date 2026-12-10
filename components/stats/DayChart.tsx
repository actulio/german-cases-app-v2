import { useTheme } from '@/hooks/useTheme';
import { Tally } from '@/utils/stats';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

const HEIGHT = 140;
const PAD_LEFT = 34;
const PAD_Y = 10;

type Day = Tally & { day: string };

/** Accuracy per day as a line; days without answers leave a gap. */
const DayChart = ({ days }: { days: Day[] }) => {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const plotW = Math.max(0, width - PAD_LEFT - 8);
  const plotH = HEIGHT - PAD_Y * 2;

  const x = (i: number) =>
    PAD_LEFT + (days.length === 1 ? plotW / 2 : (i / (days.length - 1)) * plotW);
  const y = (acc: number) => PAD_Y + (1 - acc) * plotH;

  // Runs of consecutive days with answers become separate lines.
  const runs: { i: number; acc: number }[][] = [];
  let run: { i: number; acc: number }[] = [];
  days.forEach((d, i) => {
    if (d.n === 0) {
      if (run.length) runs.push(run);
      run = [];
    } else run.push({ i, acc: d.ok / d.n });
  });
  if (run.length) runs.push(run);

  const label = (day: string) => {
    const [, m, d] = day.split('-');
    return `${Number(d)}/${Number(m)}`;
  };

  return (
    <View>
      {/* Fixed height from the first frame: growing later, inside the Section's
          entering animation, left the next Section stuck on top of the chart. */}
      <View style={{ height: HEIGHT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {[0, 0.5, 1].map((v) => (
              <React.Fragment key={v}>
                <Line
                  x1={PAD_LEFT}
                  x2={width - 8}
                  y1={y(v)}
                  y2={y(v)}
                  stroke={colors['--color-background-tertiary']}
                  strokeDasharray={v === 0.5 ? '4 4' : undefined}
                />
                <SvgText
                  x={PAD_LEFT - 6}
                  y={y(v) + 4}
                  fontSize={11}
                  textAnchor="end"
                  fill={colors['--color-text-inactive']}
                >
                  {`${v * 100}%`}
                </SvgText>
              </React.Fragment>
            ))}
            {runs.map((r, k) =>
              r.length > 1 ? (
                <Polyline
                  key={`l${k}`}
                  points={r.map((p) => `${x(p.i)},${y(p.acc)}`).join(' ')}
                  fill="none"
                  stroke={colors['--color-primary-300']}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              ) : null,
            )}
            {runs.flat().map((p) => (
              <Circle
                key={p.i}
                cx={x(p.i)}
                cy={y(p.acc)}
                r={4}
                fill={colors['--color-primary-300']}
              />
            ))}
          </Svg>
        )}
      </View>
      <View className="flex-row justify-between mt-1" style={{ paddingLeft: PAD_LEFT }}>
        <Text className="font-rubik text-xs text-text-inactive">{label(days[0].day)}</Text>
        <Text className="font-rubik text-xs text-text-inactive">Today</Text>
      </View>
    </View>
  );
};

export default DayChart;
