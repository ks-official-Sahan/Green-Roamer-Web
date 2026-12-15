"use client"

import { ShaderCanvas, type ShaderScene } from "./shader-canvas"

// Engraved hill country seen from above, like a stamp's intaglio: contour lines with every fifth
// one heavier, shaded slopes hatched, mist pooling in the valleys and cloud shadow drifting over.
// A dotted route draws in behind a walker while the map scrolls north beneath them.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uFade;
uniform float uDpr,uT,uSeed,uDark,uHead,uAcross,uMotion,uAmp;
uniform vec3 uPaper,uInk,uRoute;
out vec4 o;
// Integer hash (pcg2d): exact, so neighbouring cells agree on shared corners. A float sin/fract hash
// drifts under GPU fast-math and tears the noise into flat shards.
float hash(vec2 p){uvec2 v=uvec2(ivec2(p))*1664525u+1013904223u;
  v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;
  return float(v.x>>8)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p,int n){float a=.5,s=0.,w=0.;for(int i=0;i<5;i++){if(i>=n)break;s+=a*vn(p);w+=a;p=R*p*2.03+17.1;a*=.5;}return s/w;}
float terrain(vec2 p){
  p*=.42; // broad hills: a few ridges per screen, not texture
  vec2 q=vec2(fbm(p*.5+uSeed,2),fbm(p*.5+uSeed+5.2,2));
  p+=1.4*(q-.5);
  float b=fbm(p*.55,4),r=1.-abs(2.*fbm(p*.8+3.1,2)-1.);
  return clamp(.7*b+.5*r*r*b,0.,1.);
}
float route(float y){return uAmp*(.66*sin(y*.45+uSeed)+.34*sin(y*1.13+2.*uSeed));}
float routeD(float y){return uAmp*(.297*cos(y*.45+uSeed)+.3842*cos(y*1.13+2.*uSeed));}
// Anti-aliased line at every integer of v, half-width w device px; k is v's change per device px.
float iso(float v,float k,float w){float d=abs(fract(v+.5)-.5)/max(k,1e-4);return 1.-smoothstep(w-.6,w+.6,d);}
void main(){
  float ppu=220.*uDpr,walk=uT*.02;
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  float alpha=smoothstep(0.,uFade.x+1.,px.y)*smoothstep(0.,uFade.y+1.,uRes.y-px.y);
  if(alpha<.002){o=vec4(0);return;} // faded out: skip the terrain work
  vec2 p=vec2((px.x-uAcross*uRes.x)/ppu,px.y/ppu-walk+uSeed*7.);
  // Slope by finite differences, one device px apart: screen derivatives are too coarse for hairlines.
  float e=1./ppu,h=terrain(p);
  vec2 g=vec2(terrain(p+vec2(e,0))-h,terrain(p+vec2(0,e))-h)/e;

  // Hillshade from the slope, light from the top left; shade becomes engraved hatching.
  vec3 n=normalize(vec3(-g*.35,1.)),L=normalize(vec3(-.6,-.5,.7));
  float dark=clamp((L.z-dot(n,L))*2.2,0.,1.);
  float hd=abs(fract(dot(px,vec2(.7071))/(4.*uDpr)+.5)-.5)*4.*uDpr;
  float hw=smoothstep(.35,1.,dark)*1.2*uDpr; // only real shade is engraved
  float hatch=hw>.05?1.-smoothstep(hw-.6,hw+.6,hd):0.;

  float v=h*16.,k=16.*length(g)*e,crowd=smoothstep(.25,.6,k);
  float a=max(iso(v,k,.5*uDpr)*.2*(1.-.7*crowd),iso(v/5.,k/5.,.8*uDpr)*.34)+hatch*.12;

  vec2 drift=vec2(uT*.012,uT*.004);
  float mist=smoothstep(.42,.2,h)*smoothstep(.25,.75,fbm(p*1.1+drift+uSeed,3));
  float cloud=smoothstep(.55,.8,fbm(p*.28+vec2(-uT*.018,uT*.01)+uSeed*3.,3));
  a*=1.-.85*mist;
  vec3 paper=uPaper+(hash(floor(gl_FragCoord.xy))-.5)*.012;
  paper=mix(paper,paper+vec3(.035),mist*.6);
  paper=uDark>.5?paper+.022*(1.-cloud):paper*(1.-.045*cloud);
  vec3 col=mix(paper,uInk,clamp(a,0.,1.));

  // The walk: dots behind the walker, fading with distance; ahead of them the map is unwalked.
  float yh=uHead*uRes.y/ppu-walk+uSeed*7.,behind=p.y-yh;
  float dw=abs(p.x-route(p.y))/sqrt(1.+pow(routeD(p.y),2.))*ppu;
  float s=fract(p.y*14.)-.5,dot1=1.-smoothstep(1.1*uDpr,2.1*uDpr,length(vec2(dw,s/14.*ppu)));
  float ra=behind>0.?dot1*.6*exp(-behind/2.5):0.;
  float hp=length(vec2(p.x-route(yh),behind))*ppu/uDpr;
  ra=max(ra,1.-smoothstep(3.5,4.5,hp));
  float ph=fract(uT/3.),rr=4.+18.*ph;
  ra=max(ra,uMotion*(1.-ph)*.5*(1.-smoothstep(.6,1.6,abs(hp-rr))));
  col=mix(col,uRoute,ra*(1.-.7*mist));

  o=vec4(col*alpha,alpha);
}`

const SCENE: ShaderScene = {
  name: "Hills",
  frag: FRAG,
  fps: 15, // the map moves ~4px a second: a quarter pixel a frame, smooth at 15
  maxPixels: 1e6, // three terrain samples a pixel: cap the work on big screens
  start: [30, 330], // each visit starts somewhere else on the walk
}

type Props = {
  /** Different seed, different hills. */
  seed: number
  /** Token the canvas paints as paper: it must match the surface behind it. */
  paper: "background" | "surface"
  /** Fade-out at the top and bottom edge, in CSS px. */
  fade: [number, number]
  /** Walker's height on the canvas, 0 top to 1 bottom. */
  head?: number
  /** Where the route runs across the canvas, 0 left to 1 right. */
  across?: number
  /** How far the route swings either side of centre, in map units (1 unit = 220 CSS px). */
  wander?: number
  className?: string
}

// Engraved hill country on a WebGL2 canvas.
export function Hills({ seed, paper, fade, head = 0.4, across = 0.5, wander = 1.2, className }: Props) {
  return (
    <ShaderCanvas
      scene={SCENE}
      tokens={{ uPaper: paper, uInk: "foreground", uRoute: "primary" }}
      uniforms={{ uSeed: seed, uHead: head, uAcross: across, uAmp: wander }}
      fade={fade}
      className={className}
    />
  )
}
