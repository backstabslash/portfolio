const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
/* Pass 1: flat-shaded triangles. Writes height, tone, material, coverage. */
const VS_M = `#version 300 es
in vec3 p,n,g;in float m;uniform mat4 uM;uniform vec2 uPan;uniform float uZoom,uAsp;out float vh,vl;out vec3 vp;flat out float vm;
void main(){vec3 q=(uM*vec4(p,1.)).xyz,N=normalize(mat3(uM)*n);
 float s=(7.-q.z)/7.,k=.55+.45*s;vec2 uv=vec2(q.x/k,(q.y-.55+.55*s)/k);gl_Position=vec4((uv-uPan)*2./vec2(uZoom*uAsp,uZoom),-q.z*.12,1.);
 vh=clamp((q.z+1.9)/3.2,0.,1.);vm=m;vp=g;
 float d=clamp(dot(N,normalize(vec3(-.5,.62,.6)))*.62+.38,0.,1.);d=pow(d,1.35);
 float ao=1.;if(m<.5)ao=mix(.5,1.,smoothstep(1.12,.72,g.y))*mix(.6,1.,smoothstep(0.,.35,g.y));if(m>.5&&m<1.5)ao=mix(1.,.72,smoothstep(1.95,2.12,g.y))*mix(.62,1.,smoothstep(1.,1.35,g.y));
 float rim=pow(1.-max(N.z,0.),3.)*smoothstep(-.1,.8,N.x)*.42;vl=clamp(d*ao+rim,0.,1.);}`;
/* markings are painted on, like an old console texture */
const FS_M = `#version 300 es
precision highp float;in float vh,vl;in vec3 vp;flat in float vm;out vec4 o;uniform float uBlink,uThird,uYaw;
float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
void main(){float m=1.,l=vl;vec2 p=vec2(abs(vp.x),vp.y);
 if(vm<.5){m=(vp.z>0.&&el(p,vec2(0.,.52),vec2(.56,.62))<1.)?0.:1.;}
 else if(vm<1.5){if(vp.z>0.){
  float e=el(p,vec2(.34,1.62),vec2(.29,.275)),c=el(p,vec2(0.,1.27),vec2(.7,.3));float w=min(e,c)-.16*max(0.,1.-abs(e-c)/.5);
  /* third eye: the mask swells to hold it. t undoes the lean the sloped forehead adds when the head turns */
  vec2 t=vec2(vp.x-.69*tan(uYaw)*max(0.,vp.y-1.72),vp.y);if(uThird>.5){float k=el(t,vec2(0.,1.8),vec2(.17,.175));w=min(w,k)-.12*max(0.,1.-abs(w-k)/.5);}
  if(w<1.)m=0.;
  float b=max(uBlink,.09);if(el(p,vec2(.345,1.6),vec2(.07,.078*b))<1.){m=5.;l=0.;}
  if(uThird>.5&&el(t,vec2(0.,1.815),vec2(.064,.078*b))<1.){m=5.;l=0.;}}}
 else if(vm<2.5)m=2.;else if(vm<3.5)m=3.;else if(vm<4.5){m=4.;if(abs(vp.y-1.452+.02*smoothstep(.0,.2,p.x))<.011)l=0.;}else m=vm;
 o=vec4(vh,l,(m+.5)/8.,1.);}`;
/* Pass 2: lines. A is the old picture, B the new one. Where they agree the inks merge. */
const FS_LINES = `#version 300 es
precision highp float;out vec4 o;
uniform sampler2D uA,uB;uniform vec2 uRes,uBox,uPos,uMouse;uniform float uDpr,uPitch,uT,uSplit,uWipe,uSeed,uLight,uDrift,uFade,uCalm,uAmp;
uniform float uVeil,uVeilA,uVeilP,uRoll,uGone,uGoneB,uKeepEyes,uEye,uSeam;float LT,WV;vec3 cBg,cInk;uniform vec3 uBg,uInk,uInkA,uInkB,uTeal,uAmber,uMoss,uStone;
float hash(float n){return fract(sin(n*91.7+uSeed*13.1)*43758.5);}
vec2 box(vec2 p){vec2 c=uPos+uBox*.5;p-=c;float a=uRoll,co=cos(a),si=sin(a);p=mat2(co,-si,si,co)*p+c;return(p-uPos)/uBox;}
vec4 S(sampler2D s,vec2 p){vec2 u=box(p);if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return vec4(0.);u.y=1.-u.y;return texture(s,u);}
vec4 N(sampler2D s,vec2 p){vec2 u=box(p);if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return vec4(0.);u.y=1.-u.y;return texelFetch(s,ivec2(u*vec2(textureSize(s,0))),0);}
float wave(vec2 p){return 7.*sin(p.x*.0042+p.y*.003+uT*.11)+5.*sin(p.x*.0089-p.y*.0061-uT*.07);}
float alb(float m){return m<.5?1.:m<2.5?(LT>.5?.2:.17):m<3.5?.24:m<4.5?.5:m<6.5?.62:(LT>.5?.28:1.);}
float line(float ph,float w,float aa){float d=abs(fract(ph)-.5)*uPitch;return 1.-smoothstep(w-aa,w+aa,d);}
vec3 mat(float m){return m>6.5?uMoss:cInk;}
/* coverage and colour of one grating */
vec4 plate(sampler2D s,vec2 p,float shift,float gone){
 vec4 g=S(s,p),n=N(s,p);float c=smoothstep(.35,.65,g.a);
 float h=g.a>.02?g.r/g.a:0.;float lum=g.a>.02?g.g/g.a:0.;{float mm=floor(n.b*8.);if(mm>3.5&&mm<4.5)h=.8+(h-.8)*.35;}
 float bgp=(p.y+WV+shift)/uPitch;
 float ph=mix(bgp,(p.y+uAmp*h+shift*.4)/uPitch,step(.5,g.a));
 float aa=.6/uDpr+.12;
 float m=floor(n.b*8.);float al=alb(m),tone=LT>.5?1.-pow(lum,.62)*al*1.22:.05+pow(lum,.92)*al*1.12;
 float w=mix(.42,mix(.035,.46,clamp(tone,0.,1.))*uPitch,step(.5,g.a));if(m>4.5&&m<5.5&&n.a>.5){float e=n.g;if(uKeepEyes>.5&&gone>.01&&LT<.5)return gone>.5?vec4(cInk,1.):vec4(cBg,-1.+e);if(uEye<.99)return vec4(cInk,LT>.5?(1.-e)*uEye:0.);return vec4(LT>.5?cInk:cBg,LT>.5?1.-e:-1.+e);}
 float l=line(ph,w,aa);
 float bga=.34;
 /* a second, straight grating: against the bent lines it beats into height contours */
 float c2=cos(uVeilA),s2=sin(uVeilA);float v=(p.y*c2+p.x*s2+uVeilP)/(uPitch*1.045);
 float gap=smoothstep(-.25,.35,cos(6.28318*v));l*=mix(1.,gap,uVeil*mix(.55,1.,step(.5,g.a)));
 if(gone>0.&&n.a>.5&&m<4.5&&(m<2.5||m>3.5))l*=smoothstep(0.,1.,(1.-gone)*2.-(hash(floor(ph)+3.)));
 vec3 col=n.a>.5?mat(m):cInk;
 return vec4(col,l*mix(bga,1.,step(.5,g.a)));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
 /* hunks: whole bands of lines swap one at a time */
 float band=floor(p.y/(uPitch*7.));float r=hash(band);
 float live=uWipe>0.&&uWipe<1.?1.:0.;
 float done=step(r,uWipe*1.15-.08);float edge=live*(1.-smoothstep(0.,.16,abs(r-(uWipe*1.15-.08))));
 LT=uLight;cBg=uBg;cInk=uInk;float mir=step(.5,uSeam)*step(uSeam,p.x);
 if(mir>.5){p.x=2.*uSeam-p.x;LT=1.-LT;cBg=uInk;cInk=uBg;}
 vec2 q=p;q.x+=edge*(hash(band+7.)-.5)*90.;
 vec4 ga=S(uA,q),gb=S(uB,q);WV=min(ga.a,gb.a)>.98?0.:wave(q);
 float diff=max(abs(ga.r-gb.r)*9.,max(abs(ga.a-gb.a),abs(floor(N(uA,q).b*8.)-floor(N(uB,q).b*8.))));
 float bm=floor(N(uA,q).b*8.);if(uKeepEyes>.5&&N(uA,q).a>.5&&(bm<2.5||bm==4.))diff=max(diff,abs(uGone-uGoneB));
 diff=smoothstep(.08,.3,diff)*uSplit*done;
 vec3 c=cBg;
 vec4 k=(mir>.5||done>.5)?plate(uB,q,0.,uKeepEyes>.5?uGoneB:uGone):plate(uA,q,0.,uGone);
 if(k.a<0.){c=mix(cInk,cBg,-k.a);}else c=mix(c,k.rgb,k.a);
 /* unresolved change: both versions at once, in moire's two inks */
 if(diff>.002){float off=uPitch*.28;vec4 a2=plate(uA,q+vec2(3.,off),0.,uGone),b2=plate(uB,q-vec2(3.,off),0.,uKeepEyes>.5?uGoneB:uGone);
 vec3 dcol=cBg;
 if(LT>.5){dcol=cBg*mix(vec3(1.),uInkA,max(a2.a,0.)*.8)*mix(vec3(1.),uInkB,max(b2.a,0.)*.95);}
 else dcol=cBg+uInkA*max(a2.a,0.)*.55+uInkB*max(b2.a,0.)*.95;
 if(uKeepEyes>.5&&abs(floor(N(uB,q).b*8.)-5.)<.5&&abs(floor(N(uA,q).b*8.)-5.)>.5)dcol=uInkB;
 c=mix(c,dcol,diff);}
 float f=smoothstep(uFade,uFade+uRes.x/uDpr*.24,p.x);
 float ins=max(S(uA,q).a,S(uB,q).a);
 c=mix(cBg,c,max(mix(.0,1.,f),ins*uCalm));
 float bot=smoothstep(0.,90.,uRes.y/uDpr-p.y)*smoothstep(0.,60.,p.y);c=mix(cBg,c,max(bot,ins));
 o=vec4(c,1.);
}`;
