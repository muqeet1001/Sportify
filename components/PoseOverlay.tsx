import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';

export type PoseOverlayProps = {
  width: number;
  height: number;
  keypoints: number[][]; // [x,y,score][]
  edges: number[][];     // [i,j][]
  strokeA?: string;      // your pose color
  strokeB?: string;      // reference color (optional)
  reference?: number[][]; // optional reference kps
};

export default function PoseOverlay({ width, height, keypoints, edges, strokeA = '#00B2FF', strokeB = '#ef4444', reference }: PoseOverlayProps) {
  return (
    <View style={{ width: '100%', aspectRatio: width / height, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, overflow: 'hidden' }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        {edges.map(([i, j], idx) => {
          const a = keypoints[i];
          const b = keypoints[j];
          if (!a || !b) return null;
          return (
            <Line key={`e-a-${idx}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={strokeA} strokeWidth={3} strokeOpacity={0.9} />
          );
        })}
        {keypoints.map((p, idx) => (
          <Circle key={`k-a-${idx}`} cx={p[0]} cy={p[1]} r={4} fill={strokeA} />
        ))}
        {reference && reference.length > 0 && (
          <>
            {edges.map(([i, j], idx) => {
              const a = reference[i];
              const b = reference[j];
              if (!a || !b) return null;
              return (
                <Line key={`e-b-${idx}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={strokeB} strokeWidth={2} strokeDasharray="4 3" strokeOpacity={0.8} />
              );
            })}
            {reference.map((p, idx) => (
              <Circle key={`k-b-${idx}`} cx={p[0]} cy={p[1]} r={3} fill={strokeB} opacity={0.8} />
            ))}
          </>
        )}
      </Svg>
    </View>
  );
}
