import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';

import { Card } from '@/components/app/ui';
import { buildProjectedGlobePoints } from '@/lib/region-geo';
import { DashboardGlobePoint } from '@/types/contracts';

const GLOBE_WIDTH = 720;
const GLOBE_HEIGHT = 420;

function buildRoutes(points: ReturnType<typeof buildProjectedGlobePoints>) {
  if (points.length < 2) {
    return [];
  }

  const sorted = [...points].sort((a, b) => b.value - a.value);
  const anchor = sorted[0];

  return sorted.slice(1, 6).map((point, index) => ({
    id: `${anchor.id}-${point.id}`,
    from: anchor,
    to: point,
    duration: 6000 + index * 900,
    delay: index * 450,
  }));
}

function createArcPath(startX: number, startY: number, endX: number, endY: number) {
  const controlX = (startX + endX) / 2;
  const controlY = Math.min(startY, endY) - 36 - Math.abs(startX - endX) * 0.08;

  return `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
}

export function WorldGlobe({
  globePoints,
  totalShipments,
}: {
  globePoints: DashboardGlobePoint[];
  totalShipments: number;
}) {
  const points = buildProjectedGlobePoints(globePoints, GLOBE_WIDTH, GLOBE_HEIGHT);
  const routes = buildRoutes(points);
  const animationsRef = useRef(routes.map(() => new Animated.Value(0)));
  const routeKey = routes.map((route) => route.id).join('|');

  useEffect(() => {
    animationsRef.current = routes.map(() => new Animated.Value(0));

    const loops = animationsRef.current.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(routes[index].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: routes[index].duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ),
    );

    loops.forEach((animation) => animation.start());

    return () => {
      loops.forEach((animation) => animation.stop());
    };
  }, [routeKey]);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.copyBlock}>
          <Text style={styles.title}>Fleet Globe</Text>
          <Text style={styles.description}>
            Ships y regiones activas del dataset sobre el mapa operativo, con rutas animadas entre nodos.
          </Text>
        </View>
        <View style={styles.summaryPill}>
          <Text style={styles.summaryLabel}>{points.length} nodos</Text>
          <Text style={styles.summaryValue}>{totalShipments.toLocaleString()} envios</Text>
        </View>
      </View>

      <View style={styles.stage}>
        <Svg width="100%" height={GLOBE_HEIGHT} viewBox={`0 0 ${GLOBE_WIDTH} ${GLOBE_HEIGHT}`}>
          <Defs>
            <LinearGradient id="globeBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#020817" />
              <Stop offset="55%" stopColor="#0f172a" />
              <Stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.45} />
            </LinearGradient>
            <LinearGradient id="arcGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#7dd3fc" stopOpacity={0.25} />
              <Stop offset="50%" stopColor="#f8fafc" stopOpacity={0.85} />
              <Stop offset="100%" stopColor="#f97316" stopOpacity={0.35} />
            </LinearGradient>
            <ClipPath id="globeClip">
              <Circle cx="360" cy="210" r="142" />
            </ClipPath>
          </Defs>

          <Rect x="0" y="0" width={GLOBE_WIDTH} height={GLOBE_HEIGHT} rx="28" fill="url(#globeBg)" />
          <Circle cx="360" cy="210" r="156" fill="#0b1120" opacity={0.4} />
          <Circle cx="360" cy="210" r="142" fill="#082f49" opacity={0.96} />
          <Circle cx="360" cy="210" r="142" fill="none" stroke="#7dd3fc" strokeOpacity={0.28} strokeWidth="1.5" />

          {[0.38, 0.58, 0.78].map((scale) => (
            <Ellipse
              key={`lat-${scale}`}
              cx="360"
              cy="210"
              rx={142}
              ry={142 * scale}
              fill="none"
              stroke="#93c5fd"
              strokeOpacity={0.15}
              strokeWidth="1"
            />
          ))}
          {[0.34, 0.62, 0.86].map((scale) => (
            <Ellipse
              key={`lon-${scale}`}
              cx="360"
              cy="210"
              rx={142 * scale}
              ry={142}
              fill="none"
              stroke="#93c5fd"
              strokeOpacity={0.14}
              strokeWidth="1"
            />
          ))}

          <Rect x="218" y="68" width="284" height="284" rx="142" clipPath="url(#globeClip)" fill="transparent" />
          <Path
            clipPath="url(#globeClip)"
            d="M255 136c18-18 41-32 69-28 34 5 48 17 58 29 12 15 9 27-7 38-24 15-32 27-29 45 4 21-11 42-31 54-30 18-72 11-92-12-18-21-17-55-2-84 9-18 19-30 34-42z"
            fill="#22c55e"
            opacity={0.2}
          />
          <Path
            clipPath="url(#globeClip)"
            d="M392 114c22-17 53-27 88-18 30 8 53 24 61 48 9 28-4 50-28 65-20 12-34 24-39 42-8 26-34 43-67 45-31 2-55-10-70-31-14-20-17-48-6-69 10-20 33-33 43-51 7-13 8-23 18-31z"
            fill="#14b8a6"
            opacity={0.24}
          />
          <Path
            clipPath="url(#globeClip)"
            d="M310 244c18-10 39-13 54-7 18 7 31 23 30 39-2 22-18 43-42 53-29 13-71 12-95-4-22-15-30-44-15-61 11-12 24-11 41-20 9-5 17-10 27-10z"
            fill="#f59e0b"
            opacity={0.16}
          />

          {routes.map((route) => (
            <Path
              key={route.id}
              d={createArcPath(route.from.x, route.from.y, route.to.x, route.to.y)}
              fill="none"
              stroke="url(#arcGlow)"
              strokeWidth="2"
              strokeOpacity={0.7}
              strokeDasharray="5 8"
            />
          ))}

          {points.map((point) => (
            <Line
              key={`${point.id}-beam`}
              x1={point.x}
              y1={point.y}
              x2={point.x}
              y2={point.y - point.size * 1.5}
              stroke="#fca5a5"
              strokeOpacity={0.36}
            />
          ))}
          {points.map((point) => (
            <Circle key={`${point.id}-pulse`} cx={point.x} cy={point.y} r={point.size} fill="#ef4444" opacity={0.16} />
          ))}
          {points.map((point) => (
            <Circle key={point.id} cx={point.x} cy={point.y} r={Math.max(4, point.size * 0.36)} fill="#ef4444" />
          ))}

          {[48, 116, 184, 620].map((x, index) => (
            <Circle key={`star-${x}`} cx={x} cy={32 + index * 38} r="1.6" fill="#e2e8f0" opacity={0.65} />
          ))}
          {[554, 664, 92, 610].map((x, index) => (
            <Circle key={`star-b-${x}`} cx={x} cy={88 + index * 67} r="1.2" fill="#93c5fd" opacity={0.55} />
          ))}
        </Svg>

        {routes.map((route, index) => {
          const progress = animationsRef.current[index];
          const rotate = `${Math.atan2(route.to.y - route.from.y, route.to.x - route.from.x)}rad`;

          return (
            <Animated.View
              key={`${route.id}-plane`}
              pointerEvents="none"
              style={[
                styles.plane,
                {
                  transform: [
                    { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [route.from.x - 9, route.to.x - 9] }) },
                    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [route.from.y - 9, route.to.y - 9] }) },
                    { rotate },
                  ],
                },
              ]}>
              <Svg width="18" height="18" viewBox="0 0 18 18">
                <Polygon points="1,9 17,6 11,9 17,12" fill="#f8fafc" />
                <Line x1="11" y1="9" x2="6" y2="3" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" />
                <Line x1="11" y1="9" x2="6" y2="15" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" />
              </Svg>
            </Animated.View>
          );
        })}

        <View style={styles.legend}>
          {points.slice(0, 6).map((point) => (
            <View key={`${point.id}-legend`} style={styles.legendRow}>
              <View style={[styles.legendDot, { width: point.size * 0.7, height: point.size * 0.7 }]} />
              <Text style={styles.legendLabel}>{point.label}</Text>
              <Text style={styles.legendValue}>{point.source === 'ship' ? 'ship' : point.region ?? 'region'}</Text>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 320,
    flex: 1.35,
    backgroundColor: '#020817',
    borderColor: '#0f2744',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    flexWrap: 'wrap',
  },
  copyBlock: {
    flex: 1,
    minWidth: 240,
    gap: 6,
  },
  title: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '700',
  },
  description: {
    color: '#cbd5e1',
    lineHeight: 20,
    maxWidth: 520,
  },
  summaryPill: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(125, 211, 252, 0.16)',
    gap: 2,
  },
  summaryLabel: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  summaryValue: {
    color: '#f8fafc',
    fontWeight: '800',
    fontSize: 16,
  },
  stage: {
    position: 'relative',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#020817',
  },
  plane: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  legend: {
    position: 'absolute',
    right: 18,
    top: 18,
    width: 210,
    gap: 10,
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(2, 6, 23, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    borderRadius: 999,
    backgroundColor: '#ef4444',
  },
  legendLabel: {
    flex: 1,
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: 12,
  },
  legendValue: {
    color: '#fca5a5',
    fontWeight: '700',
    fontSize: 12,
  },
});
