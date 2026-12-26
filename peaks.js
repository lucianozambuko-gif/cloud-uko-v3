/**
 * CLOUD UKO - PEAKS LAYER
 * =======================
 * The live 3D mountains behind the site, the scroll film on the homepage and
 * the "how it works" climb. Plain WebGL + JavaScript: no libraries, no video.
 *
 * Every camera shot is a line of numbers in SHOTS and PAGES below.
 * Nothing is drawn while no mountain is on screen. The picture gets softer on
 * slow devices, and very slow ones only redraw while you scroll.
 * No WebGL or reduced motion: the still picture img/peaks/peaks.jpg stays.
 */
(function () {
    'use strict';
    var root = document.documentElement;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var holder = document.querySelector('.orbit');
    if (!holder) return;

    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

    /* ---------- Films: sections that stay put while their scenes play ---------- */
    var films = [].slice.call(document.querySelectorAll('.film')).map(function (el) {
        return { el: el, scenes: [].slice.call(el.querySelectorAll('.scene')), climb: el.classList.contains('climb'), at: 0 };
    });
    if (!calm) {
        root.classList.add('film-on');
        films.forEach(function (f) { f.el.style.setProperty('--scenes', f.scenes.length); });
    }
    function updateFilm() {
        if (calm) return;
        films.forEach(function (f) {
            var r = f.el.getBoundingClientRect();
            f.at = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1) * (f.scenes.length - 1);
            f.scenes.forEach(function (s, i) {
                var q = f.at - i, on = Math.abs(q) < 0.4;
                if (s.classList.contains('on') !== on) s.classList.toggle('on', on);
                if (Math.abs(q) < 1) s.style.setProperty('--q', q.toFixed(3));
            });
        });
    }

    /* ---------- Camera shots ----------
       distance, tilt, turn, roll, x, y, hour, trail
       hour: 0 night, 0.5 sunrise or sunset, 1 midday
       trail: how much of the path up the mountain is lit (0 to 1)
       Each shot is written twice: for wide screens, then for phones. */
    var SHOTS = {film: [[[16, 6, -36, 0, 0, 0.3, 0.5, 0], [19, 7, -36, 0, 0, 0.3, 0.5, 0]], [[20, 8, -8, 0, 0, 0.26, 0.74, 0], [24, 8, -8, 0, 0, 0.56, 0.64, 0]], [[14, 6, -58, -2, -0.45, 0.2, 0.98, 0], [21, 7, -58, 0, 0, 0.44, 0.98, 0]], [[17, 10, 14, 2, 0, 0.42, 0.47, 0], [21, 10, 14, 0, 0, 0.42, 0.47, 0]], [[19, 8, -20, 0, 0, 0.4, 0.05, 0], [23, 8, -20, 0, 0, 0.42, 0.05, 0]]], climb: [[[20, 5, 47, 0, 0.34, 0.16, 0.36, 0.3], [24, 6, 47, 0, 0, 0.42, 0.36, 0.3]], [[15, 8, 39, 0, 0.36, 0.1, 0.44, 0.5], [20, 8, 39, 0, 0, 0.4, 0.44, 0.5]], [[12.5, 12, 29, 0, 0.36, 0.06, 0.55, 0.74], [17, 12, 29, 0, 0, 0.36, 0.55, 0.74]], [[13, 17, 13, 0, 0.34, 0.02, 0.7, 1], [17, 16, 13, 0, 0, 0.34, 0.7, 1]]], end: [[17, 5, -44, 0, 0, 0.34, 0.5, 0], [20, 6, -44, 0, 0, 0.36, 0.5, 0]]};
    /* Each page has its own mountain. form: 0 the Cloud UKO peaks, 1 a long
       curved wall, 2 spires, 3 a flat table, 4 three round domes.
       shots: arriving on the page, then after the camera has flown in. */
    var PAGES = {'about': {form: 1, shots: [[[24, 8, -20, 0, 0.34, 0.14, 0.5, 0], [27.599999999999998, 8, -20, 0, 0, 0.42, 0.5, 0]], [[14, 7, 4, 0, 0.2, 0.12, 0.56, 0], [16.099999999999998, 7, 4, 0, 0, 0.34, 0.56, 0]]]},
        'service': {form: 4, shots: [[[24, 9, 22, 0, 0.36, 0.14, 0.86, 0], [27.599999999999998, 9, 22, 0, 0, 0.42, 0.86, 0]], [[13.5, 9, -4, 0, 0.24, 0.1, 0.9199999999999999, 0], [15.524999999999999, 9, -4, 0, 0, 0.34, 0.9199999999999999, 0]]]},
        'projects': {form: 2, shots: [[[23, 6, -30, 0, 0.36, 0.12, 0.46, 0], [26.45, 6, -30, 0, 0, 0.42, 0.46, 0]], [[13, 8, 0, 0, 0.24, 0.04, 0.52, 0], [14.95, 8, 0, 0, 0, 0.34, 0.52, 0]]]},
        'demos': {form: 3, shots: [[[25, 8, 24, 0, 0.34, 0.16, 0.62, 0], [28.749999999999996, 8, 24, 0, 0, 0.42, 0.62, 0]], [[15, 8, 2, 0, 0.16, 0.12, 0.6799999999999999, 0], [17.25, 8, 2, 0, 0, 0.34, 0.6799999999999999, 0]]]},
        'contact': {form: 0, shots: [[[22, 7, -22, 0, 0.36, 0.14, 0.06, 0], [25.299999999999997, 7, -22, 0, 0, 0.42, 0.06, 0]], [[13, 8, -34, 0, 0.24, 0.1, 0.12, 0], [14.95, 8, -34, 0, 0, 0.34, 0.12, 0]]]},
        'cloud-infrastructure': {form: 2, shots: [[[23, 7, 40, 0, 0.36, 0.1, 0.9, 0], [26.45, 7, 40, 0, 0, 0.42, 0.9, 0]], [[14, 8, 18, 0, 0.24, 0.04, 0.96, 0], [16.099999999999998, 8, 18, 0, 0, 0.34, 0.96, 0]]]},
        'data-driven-marketing': {form: 4, shots: [[[24, 7, -34, 0, 0.36, 0.12, 0.5, 0], [27.599999999999998, 7, -34, 0, 0, 0.42, 0.5, 0]], [[14, 8, -10, 0, 0.24, 0.08, 0.56, 0], [16.099999999999998, 8, -10, 0, 0, 0.34, 0.56, 0]]]},
        'smart-automation': {form: 1, shots: [[[24, 8, 24, 0, 0.34, 0.14, 0.08, 0], [27.599999999999998, 8, 24, 0, 0, 0.42, 0.08, 0]], [[14, 7, 0, 0, 0.2, 0.12, 0.14, 0], [16.099999999999998, 7, 0, 0, 0, 0.34, 0.14, 0]]]},
        'uko-administration': {form: 3, shots: [[[25, 7, -30, 0, 0.34, 0.14, 0.45, 0], [28.749999999999996, 7, -30, 0, 0, 0.42, 0.45, 0]], [[15, 8, -6, 0, 0.18, 0.12, 0.51, 0], [17.25, 8, -6, 0, 0, 0.34, 0.51, 0]]]},
        '404': {form: 2, shots: [[[24, 6, 20, 0, 0.34, 0.1, 0.06, 0], [27.599999999999998, 6, 20, 0, 0, 0.42, 0.06, 0]], [[15, 7, 0, 0, 0.24, 0.06, 0.12, 0], [17.25, 7, 0, 0, 0, 0.34, 0.12, 0]]]}};
    var name = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
    var page = PAGES[document.body.getAttribute('data-peak') || name] || PAGES.about;
    var form = films.length ? 0 : page.form;
    function pick(s) { return s[innerWidth < innerHeight * 0.9 ? 1 : 0]; }
    function between(a, b, t) { return a.map(function (v, k) { return v + (b[k] - v) * t; }); }

    var heroes = [].slice.call(document.querySelectorAll('.page-hero, .final'));
    function shot() {
        var best = null, seen = 0, kind = '';
        function look(el, get) {
            var r = el.getBoundingClientRect();
            var v = (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(innerHeight, Math.max(1, r.height));
            if (v > seen) { seen = v; kind = el.classList.contains('climb') ? 'climb' : el.classList.contains('final') ? 'final' : el.classList.contains('film') ? 'film' : 'hero'; best = function () { return get(r); }; }
        }
        films.forEach(function (f) {
            look(f.el, function () {
                var set = f.climb ? SHOTS.climb : SHOTS.film, i = Math.min(set.length - 1, Math.floor(f.at)), j = Math.min(set.length - 1, i + 1);
                return between(pick(set[i]), pick(set[j]), ease((f.at - i - 0.12) / 0.76));
            });
        });
        heroes.forEach(function (el) {
            look(el, function (r) {
                if (el.classList.contains('final')) return films.length ? pick(SHOTS.end) : pick(page.shots[0]).map(function (v, k) { return k === 4 ? 0 : k === 5 ? 0.36 : v; });
                return between(pick(page.shots[0]), pick(page.shots[1]), ease(-r.top / Math.max(1, r.height - innerHeight * 0.75)));
            });
        });
        if (best && holder.dataset.shade !== kind) holder.dataset.shade = kind;
        return best ? { cam: best(), show: ease(seen * 1.5 - 0.25) } : { cam: null, show: 0 };
    }

    /* ---------- The mountains ----------
       A ray is walked from the camera for every pixel until it meets rock or
       cloud. The land is ridged noise, the clouds a second, moving surface. */
    var FRAG = `precision highp float;uniform vec2 R,O;uniform float T,S,F,E,G;uniform vec4 C;uniform sampler2D X;
// F = which mountain, E = hour (0 night, .5 sunrise or sunset, 1 midday), G = how far the trail is lit
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(X,(i+f+.5)/256.).r;}
const mat2 M2=mat2(.8,.6,-.6,.8);
float ridge(vec2 p,int oct){float a=.5,s=0.,w=1.;for(int i=0;i<7;i++){if(i>=oct)break;float n=1.-abs(2.*n2(p)-1.);n*=n;s+=a*n*w;w=clamp(n*1.6,0.,1.);p=M2*p*2.07+11.3;a*=.5;}return s;}
float gs(vec2 p,float k){return exp(-dot(p,p)*k);}
float cone(vec2 p,vec2 c,float h,float r){return h*exp(-pow(length(p-c)/r,1.25));}
float land(vec2 p,int oct){
 float r=length(p),far=smoothstep(9.,17.,r),n=ridge(p*.42+3.1,oct);
 if(F<.5){float m=gs(p,.10)+.75*gs(p-vec2(-4.2,-2.6),.22)+.62*gs(p-vec2(4.4,-1.),.25)+.75*far;return -1.1+3.5*m*(.18+n);}
 float h=-1.1+3.5*.75*far*(.18+n),n1=ridge(p*1.25+7.7,oct),d=n-.35+(n1-.35)*.55;
 if(F<1.5){ // The Amphitheatre: one long curved wall with a peak at each end
  float a=abs(length(p-vec2(0.,5.))-6.6)+(n2(p*2.1)-.5)*.5-d*.55;float g=smoothstep(4.6,2.2,p.y);
  return max(h,-1.1+g*(smoothstep(1.15,.5,a)*(2.05+.25*n)+.9*exp(-a*a*.35)*(.5+n))+cone(p,vec2(-4.7,.1),1.5,.55)*(.6+n)+cone(p,vec2(4.9,-.3),1.2,.6)*(.6+n));}
 if(F<2.5){ // Spires
  float c=max(max(cone(p,vec2(0.,-.2),3.3,.95),cone(p,vec2(-1.5,.5),2.5,.8)),max(cone(p,vec2(1.45,.1),2.75,.75),cone(p,vec2(2.7,-.9),2.2,.9)));
  c=max(c,max(cone(p,vec2(-2.8,-.5),2.3,.9),cone(p,vec2(.7,1.3),1.7,.7)));return max(h,-1.1+c*(.5+.6*n+.55*n1)+(1.1*n+.5*n1)*gs(p,.10));}
 if(F<3.5){ // A flat table with a sharp peak on either side
  vec2 q=abs(p-vec2(0.,-.3))-vec2(2.5,.55);float a=length(max(q,0.))+min(max(q.x,q.y),0.)*.2+(n2(p*2.6)-.5)*.4-d*.24;
  return max(h,-1.1+smoothstep(.6,.1,a)*1.75+1.1*exp(-max(a,0.)*.8)*(.5+.3*n+.25*n1)+cone(p,vec2(4.1,.3),2.3,.9)*(.4+.6*n+.7*n1)+cone(p,vec2(-4.2,.9),1.9,.8)*(.4+.6*n+.7*n1));}
 // Three round huts of rock
 float o=0.;for(int i=0;i<3;i++){vec2 c=i==0?vec2(-2.5,.45):i==1?vec2(.05,-.35):vec2(2.4,.2);float k=i==1?1.12:.96,a=length(p-c)/k+(n2(p*3.1)-.5)*.16-d*.17;
  o=max(o,(smoothstep(1.04,.72,a)*1.35+sqrt(max(0.,1.-a*a*1.05))*.75*(.85+.2*n1)+1.15*exp(-max(a-.8,0.)*.9)*(.45+.35*n+.35*n1))*(k*.95)*(.9+.2*n));}
 return max(h,-1.1+o);}
float bl(vec2 p){float n=2.*n2(p)-1.;return sqrt(n*n+.02);}
float sea(vec2 p){vec2 q=p*.8+vec2(T*.022,T*.009);return -.12+.3*bl(q)+.12*bl(M2*q*2.2+5.+T*.012)+.045*bl(q*4.9+T*.02)+.02*n2(q*11.);}
// Night, sunrise, midday
vec3 k3(vec3 a,vec3 b,vec3 c){return E<.5?mix(a,b,E*2.):mix(b,c,E*2.-1.);}
// The trail up the mountain: zigzags from B to the summit A, painted on the rock
const vec2 TA=vec2(0.650,1.038),TB=vec2(1.969,2.922);
float zig(float s){return sin(s*20.)*.2*(1.-s)*smoothstep(0.,.12,s);}
vec2 trail(float s){vec2 d=TA-TB;return mix(TB,TA,s)+normalize(vec2(-d.y,d.x))*zig(s);}
vec3 lamp(vec3 b,vec3 ro,vec3 rd,float lim,vec3 c,float k){vec3 v=b-ro;float t=dot(v,rd);if(t<0.||t>lim+.12)return vec3(0.);float d=length(v-rd*t)/t;return c*(k*.0000045/(d*d+.0000035)+k*.00035/(d+.004)*.05);}
void main(){
 vec2 u=(gl_FragCoord.xy*2.-R)/S-O;float cr=cos(C.w),sr=sin(C.w);u=mat2(cr,-sr,sr,cr)*u;
 float D=C.x*.42;vec3 at=vec3(0.,.75,0.),ro=at+D*vec3(cos(C.y)*sin(C.z),sin(C.y),cos(C.y)*cos(C.z)),f=normalize(at-ro),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),rd=normalize(u.x*x+u.y*y+1.9*f);
 float night=smoothstep(.3,.08,E),sn=smoothstep(.2,.42,E),day=smoothstep(.5,1.,E);
 vec3 LS=normalize(vec3(.72,mix(-.06,.17,smoothstep(.1,.5,E))+.42*day,F<.5?-.7:F<2.5&&F>1.5?-.35:.42)),LM=normalize(vec3(-.5,.62,-.35));
 vec3 L=E<.27?LM:LS;float I=E<.27?night*.5:sn;
 float sd=max(dot(rd,LS),0.),el=max(rd.y,0.);
 vec3 warm=k3(vec3(.55,.7,1.),vec3(1.,.46,.2),vec3(1.,.9,.76)),glow=mix(vec3(1.,.42,.2),vec3(1.,.88,.7),day)*smoothstep(.1,.4,E);
 vec3 sky=mix(k3(vec3(.055,.05,.14),vec3(.42,.16,.20),vec3(.42,.60,.80)),k3(vec3(.018,.024,.075),vec3(.06,.055,.18),vec3(.10,.27,.60)),1.-exp(-el*6.));
 sky=mix(sky,k3(vec3(.006,.009,.032),vec3(.012,.018,.07),vec3(.025,.10,.34)),1.-exp(-el*1.9));
 sky+=glow*(pow(sd,7.)*.55*exp(-el*3.)*(1.-.6*day)+pow(sd,90.)*.8)+vec3(1.,.85,.6)*smoothstep(.9993,.9997,sd)*3.*sn;
 float md=max(dot(rd,LM),0.);sky+=night*vec3(.75,.85,1.)*(smoothstep(.9994,.9997,md)*1.1+pow(md,60.)*.10);
 float st=n2(rd.xz/(el+.12)*vec2(2.,5.));sky+=mix(k3(vec3(.02,.025,.06),vec3(.3,.1,.2),vec3(.5,.52,.55)),glow,pow(sd,3.)*(1.-.7*day))*smoothstep(.55,.95,st)*.3*exp(-el*3.)*smoothstep(0.,.1,el);
 vec3 sp=rd*150.,s3=floor(sp);float sk=h2(s3.xy+s3.z*17.);sky+=step(mix(.992,.965,night),sk)*smoothstep(.42,.08,length(fract(sp)-.5))*mix(smoothstep(.35,.7,el),smoothstep(.02,.25,el),night)*(.35+.65*h2(s3.yz+3.))*(1.-day)*.8;
 // A faint band of the Milky Way
 float mw=dot(rd,normalize(vec3(.6,.35,.7)));sky+=night*vec3(.07,.075,.13)*exp(-mw*mw*22.)*n2(rd.xy*9.+rd.z*5.)*smoothstep(0.,.3,el);
 vec3 col=sky;float t=.2,lt,which=0.,lim=99.;if(ro.y>3.&&rd.y<0.)t=(3.-ro.y)/rd.y;lt=t;
 for(int i=0;i<150;i++){vec3 p=ro+rd*t;if(t>26.||(p.y>3.&&rd.y>0.))break;float d=min(p.y-land(p.xz,4),p.y-sea(p.xz));
  if(d<.0012*t+.001){which=1.;break;}lt=t;t+=clamp(d*(F<.5?.36:.24),.005+.0012*t,1.1);}
 if(which>0.){for(int i=0;i<5;i++){float m=(lt+t)*.5;vec3 p=ro+rd*m;if(p.y-max(land(p.xz,4),sea(p.xz))>0.)lt=m;else t=m;}
  lim=t;vec3 p=ro+rd*t;float hl=land(p.xz,7),hs=sea(p.xz);vec2 e=vec2(.0025*t+.004,0.);
  vec3 n=normalize(vec3(land(p.xz-e,7)-land(p.xz+e,7),2.*e.x,land(p.xz-e.yx,7)-land(p.xz+e.yx,7)));
  float sh=1.,k=.06;for(int i=0;i<14;i++){vec3 q=p+L*k;float g=q.y-land(q.xz,3);sh=min(sh,clamp(.5+g*7./k*.35,0.,1.));k+=.05+k*.28;if(k>5.||sh<.02)break;}
  float band=n2(vec2(p.y*9.+n2(p.xz*3.)*1.5,p.x*.3));vec3 rock=mix(vec3(.13,.095,.10),vec3(.30,.20,.17),band);
  vec3 grass=mix(vec3(.26,.2,.1),vec3(.17,.2,.07),day);rock=mix(rock,grass,smoothstep(.62,.85,n.y)*(F<.5?.7:.95));
  if(F<2.5&&(F<.5||F>1.5))rock=mix(rock,vec3(.8,.82,.92),smoothstep(.95,1.5,p.y+n2(p.xz*6.)*.35)*smoothstep(.42,.66,n.y)*.9);
  vec3 amb=k3(vec3(.055,.08,.19),vec3(.13,.17,.42),vec3(.62,.72,.95));
  vec3 c1=rock*(warm*3.6*I*max(dot(n,L),0.)*sh+amb*(.55+.45*n.y)+glow*vec3(.35,.3,.6)*max(dot(n,vec3(-L.x,.2,-L.z)),0.)*.35);
  if(G>0.){vec2 d=TA-TB;float len=length(d);vec2 dn=d/len,q=p.xz-TB;float s=dot(q,dn)/len,o=dot(q,vec2(-dn.y,dn.x))-zig(s);
   float sl=1./sqrt(1.+16.*(1.-s)*(1.-s)*step(0.,s));o*=mix(sl,1.,.35);float on=step(0.,s)*smoothstep(G+.012,G-.012,s);
   float w=.010+.0016*t;c1+=vec3(1.,.62,.28)*on*(1.6*smoothstep(w,w*.3,abs(o))+.22*exp(-abs(o)*22.))*(.8+.2*sin(s*90.-T*3.));}
  vec2 s=vec2(.09+.006*t,0.);vec3 m=normalize(vec3(sea(p.xz-s)-sea(p.xz+s),1.5*s.x,sea(p.xz-s.yx)-sea(p.xz+s.yx)));
  float w=clamp(dot(m,L)*1.25+.12,0.,1.)*mix(.35,1.,sh)*(E<.27?night:sn);
  vec3 c2=mix(k3(vec3(.028,.034,.095),vec3(.085,.085,.24),vec3(.27,.36,.58)),k3(vec3(.13,.175,.35),vec3(.95,.47,.36),vec3(1.,.96,.92)),w*.85)+glow*pow(sd,5.)*.35*w+vec3(.05,.03,.09)*smoothstep(-.1,.3,hs)*(.3+.7*sn);
  col=mix(c2,c1,smoothstep(-.02,.14,hl-hs+(n2(p.xz*5.+T*.03)-.5)*.08));
  vec3 air=mix(k3(vec3(.04,.045,.12),vec3(.24,.14,.27),vec3(.46,.60,.78)),glow*.95,pow(sd,4.)*.75*(1.-.5*day));col=mix(col,mix(air,sky,.4),1.-exp(-pow(t*.062,1.8)));}
 col+=glow*pow(sd,6.)*.10;
 // Lamps in the windows of huts along the slopes, lit after dark
 if(E<.42){float on=smoothstep(.42,.22,E);for(int i=0;i<9;i++){float k=float(i);vec2 q=vec2(h2(vec2(k,2.))*6.4-3.2,h2(vec2(k,5.))*2.2+.3);float hh=land(q,4);if(hh>sea(q)+.02)col+=lamp(vec3(q.x,hh+.05,q.y),ro,rd,lim,vec3(1.,.62,.28),2.6)*on*(.85+.15*sin(T*2.+k*4.));}}
 if(G>0.){vec2 q=trail(min(G,1.));col+=lamp(vec3(q.x,land(q,4)+.07,q.y),ro,rd,lim,vec3(1.,.8,.5),3.2);}
 // Birds
 if(E>.3)for(int i=0;i<6;i++){float k=float(i);vec3 b=vec3(mod(T*.32+3.,16.)-8.-abs(k-2.)*.24,1.95+.12*sin(T*.4+k)-.05*k,1.2+(k-2.)*.26)-ro;float z=dot(b,f);if(z<1.||z>lim)continue;
  vec2 d=u-1.9*vec2(dot(b,x),dot(b,y))/z;float sc=.085*1.9/z;d/=sc;float a=abs(d.x);if(a>1.2)continue;float fl=sin(T*7.+k*2.1)*.55+.15;float w=abs(d.y-a*fl*(1.4-.7*a));col=mix(col,vec3(.03,.02,.05),smoothstep(1.,.8,a)*smoothstep(.2*(1.1-a)+.09,.02,w)*.85*smoothstep(.3,.45,E));}
 col=1.-exp(-col*1.5);col=pow(col,vec3(.86));col+=(h2(gl_FragCoord.xy+T)-.5)/200.;gl_FragColor=vec4(col,1.);}`;

    var canvas, gl, U = {}, progs = {}, use = null;
    function setup() {
        canvas = document.createElement('canvas');
        gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
        if (!gl) return false;
        function sh(type, src) {
            var s = gl.createShader(type);
            gl.shaderSource(s, src); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
            return s;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        use = function (name) {
            if (!progs[name]) {
                var prog = gl.createProgram();
                gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
                gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
                gl.bindAttribLocation(prog, 0, 'p');
                gl.linkProgram(prog);
                if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
                var u = {};
                ['R', 'O', 'T', 'S', 'C', 'F', 'E', 'G'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
                progs[name] = { p: prog, u: u };
            }
            gl.useProgram(progs[name].p); U = progs[name].u;
        };
        // Noise picture: green is red shifted, so one lookup gives two layers
        var n = 256, r = new Uint8Array(n * n), px = new Uint8Array(n * n * 4), seed = 7;
        for (var i = 0; i < r.length; i++) { seed = (seed * 16807) % 2147483647; r[i] = (seed & 255) ^ (seed >> 11 & 255); }
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var k = (y * n + x) * 4; px[k] = r[y * n + x]; px[k + 1] = r[(y + 17) % n * n + (x + 37) % n]; px[k + 3] = 255; }
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
use('peaks');
        canvas.addEventListener('webglcontextlost', function () { dead = true; canvas.remove(); });
        return true;
    }

    var dead = false;
    var BUDGET = [130000, 240000, 420000, 800000];   // pixels drawn per frame, softest to sharpest
    var level = innerWidth < 700 ? 1 : 2;
    var W = 0, H = 0;
    function size() {
        W = holder.clientWidth; H = holder.clientHeight;
        var k = Math.min(Math.min(devicePixelRatio || 1, 2), Math.sqrt(BUDGET[level] / (W * H)));
        canvas.width = Math.max(2, Math.round(W * k));
        canvas.height = Math.max(2, Math.round(H * k));
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    var RAD = Math.PI / 180;
    function draw(c, t) {
        var w = canvas.width, h = canvas.height, s = Math.min(h, w * 1.25);
        gl.uniform2f(U.R, w, h);
        gl.uniform1f(U.S, s);
        gl.uniform2f(U.O, c[4] * w / s, c[5] * h / s);
        gl.uniform1f(U.T, t);
        gl.uniform4f(U.C, c[0], c[1] * RAD, c[2] * RAD, c[3] * RAD);
        gl.uniform1f(U.F, form); gl.uniform1f(U.E, c[6]); gl.uniform1f(U.G, c[7]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- Loop ---------- */
    var now = null, shown = -1, last = 0, clock = 40, slow = 0, count = 0, warm = 20, still = false, moved = true;
    var mx = 0, my = 0, px = 0, py = 0;

    function loop(ts) {
        if (dead) return;
        requestAnimationFrame(loop);
        if (document.hidden) { last = ts; return; }
        var ms = ts - last;
        if (ms < 14) return;
        last = ts;

        var s = shot();
        if (nightUntil > ts && s.cam) { s.cam = s.cam.slice(); s.cam[6] = 0; }
        var show = Math.round(s.show * 100) / 100;
        if (show !== shown) {
            root.classList.toggle('reading', !show);
            holder.style.opacity = show; holder.style.visibility = show ? 'visible' : 'hidden'; }
        if (!show) { shown = show; warm = 10; return; }
        if (!now || shown <= 0.02) now = s.cam.slice();
        shown = show;

        // Glide to the shot; the pointer leans the camera a little
        var k = 1 - Math.exp(-Math.min(ms, 60) / 190), gap = 0;
        for (var i = 0; i < 8; i++) { var d = s.cam[i] - now[i]; gap += Math.abs(d); now[i] += d * k; }
        px += (mx - px) * k * 0.5; py += (my - py) * k * 0.5;
        if (still && gap < 0.02 && !moved) return;
        moved = false;
        if (!still) clock += Math.min(ms, 60) / 1000;
        draw([now[0], now[1] + py * 2.5, now[2] + px * 5 + Math.sin(clock * 0.07) * 4, now[3], now[4], now[5], now[6], now[7]], clock);

        // Slow for a while? Softer picture first, then only redraw while scrolling
        if (warm > 0) { warm--; return; }
        slow += Math.min(ms, 250);
        if (++count === 40) {
            var avg = slow / count;
            slow = count = 0;
            if (avg > 24) {
                if (level > 0) { level--; size(); warm = 15; }
                else if (avg > 45) still = true;
            }
        }
    }

    var nightUntil = 0; // the hidden code turns the sky to night for a minute
    addEventListener('cu-night', function () { nightUntil = performance.now() + 60000; });
    addEventListener('scroll', updateFilm, { passive: true });
    addEventListener('resize', updateFilm, { passive: true });
    updateFilm();

    if (calm) { holder.classList.add('still'); return; }
    try { if (!setup()) { holder.classList.add('still'); return; } } catch (e) { console.error('[peaks.js]', e); holder.classList.add('still'); return; }
    holder.appendChild(canvas);
    size();
    addEventListener('resize', function () {
        // Phone address bars change the height all the time: only the width matters there
        if (holder.clientWidth !== W || Math.abs(holder.clientHeight - H) > 120) size();
        moved = true;
    }, { passive: true });
    if (matchMedia('(pointer: fine)').matches) {
        addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    }
    // Used to retake the still pictures: CUPeaks.frame(shot, time, width, height, mountain)
    window.CUPeaks = { frame: function (c, t, w, h, f) { form = f || 0; canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); draw(c, t); return canvas.toDataURL('image/jpeg', 0.92); } };
    requestAnimationFrame(loop);
})();
