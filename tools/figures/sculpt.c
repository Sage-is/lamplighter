#include <math.h>
#include <stdio.h>
#include <stdlib.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V r={x,y,z};return r;} static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static V add3(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static float len(V a){return sqrtf(dot(a,a));} static V nrm(V a){return mul(a,1/len(a));} static float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static float mx(float a,float b){return a>b?a:b;} static float mixf(float a,float b,float t){return a+(b-a)*t;} static float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static float D;static int M; static void A(float d,int m){if(d<D){D=d;M=m;}}
enum{BONE=1,PALE,BLOOD,STONE,DARK,STEEL,GLOW};
static float ell(V p,V c,V r){p=sub(p,c);float k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k1<1e-6?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;}
static float cap(V p,V a,V b,float r,float q){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);return len(sub(pa,mul(ba,h)))-mixf(r,q,h);}
static float box(V p,V c,V b,float r){p=sub(p,c);V q=v(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);return len(v(mx(q.x,0),mx(q.y,0),mx(q.z,0)))+fminf(mx(q.x,mx(q.y,q.z)),0)-r;}
static float smin(float a,float b,float k){float h=cl(.5+.5*(b-a)/k,0,1);return mixf(b,a,h)-k*h*(1-h);}
static float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.f;}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define L(i,j) mixf(h3(x,y+i,z+j),h3(x+1,y+i,z+j),a)
return mixf(mixf(L(0,0),L(1,0),b),mixf(L(0,1),L(1,1),b),c);}
static V sx(V p){return v(fabsf(p.x),p.y,p.z);}
/* gaunt skull: c = centre, s = size */
static float skull(V p,V c,float s,float jaw){V q=mul(sub(p,c),1/s);V m=sx(q);
 float d=ell(q,v(0,.12,-.05),v(.74,.8,.85)); d=smin(d,ell(m,v(.3,-.32,.35),v(.3,.2,.28)),.18); d=smin(d,box(q,v(0,-.5,.35),v(.27,.2,.26),.1),.15);
 float j=smin(cap(m,v(.5,-.35,.05),v(.3,-.9-jaw,.38),.09,.1),cap(q,v(-.24,-.95-jaw,.42),v(.24,-.95-jaw,.42),.12,.12),.12); d=fminf(d,j);
 d=mx(d,-ell(m,v(.31,-.02,.74),v(.21,.2,.34))); d=mx(d,-ell(q,v(0,-.32,.8),v(.1,.15,.25)));
 if(q.z>.45&&q.y<-.52&&q.y>-.92-jaw){d+=.035*(fabsf(sinf(q.x*24))<.35);d=mx(d,.09-fabsf(q.y+.71+jaw*.5)-.0);} return d*s*.8;}
static void bone(V p,V a,V b,float r){A(smin(cap(p,a,b,r*.72,r*.72),fminf(len(sub(p,a))-r*1.35,len(sub(p,b))-r*1.35),r*.8),BONE);}
static void hand(V p,V h,V dir,float s,int m){V side=nrm(v(dir.y+.3,-dir.x,0));A(len(sub(p,h))-s*.9,m);for(int i=-1;i<3;i++){V a=add3(h,mul(side,(i-.5f)*s*.7));V b=add3(a,add3(mul(dir,s*2.2),mul(side,(i-.5f)*s*.35)));V c=add3(b,add3(mul(dir,s*1.7),v(0,-s*.5,s*.8)));A(cap(p,a,b,s*.32,s*.28),m);A(cap(p,b,c,s*.28,s*.15),m);}}
static void sword(V p,V h,V t){V d=nrm(sub(t,h));V q=sub(p,h);float y=dot(q,d);V r=sub(q,mul(d,y));float L=len(sub(t,h));float w=.017*(1-ss(.8*L,L,y));A(mx(mx(-y,y-L),len(v(r.x,r.y,r.z*3))-w)*.6,STEEL);
 V s=nrm(v(d.y,-d.x,0));A(cap(p,add3(h,mul(s,.05)),add3(h,mul(s,-.05)),.009,.009),STEEL);A(cap(p,h,add3(h,mul(d,-.07)),.01,.012),DARK);}
static void skeleton(V p,int f){float ph=f<8?f*.785398f:.9,sw=sinf(ph);p.y-=.014*fabsf(cosf(ph))-.014;p.x-=.014*cosf(ph);p.z-=.05*ss(.45,.95,p.y);{float tw=(f<8?.2f:0)*sw*ss(.45,.75,p.y)*ss(.86,.8,p.y),c=cosf(tw),q=sinf(tw);p=v(p.x*c-p.z*q,p.y,p.x*q+p.z*c);}V m=sx(p);
 A(skull(p,v(0,.88,.045),.088,f>7?.22:.04),BONE);
 for(int i=0;i<10;i++){float y=.79-i*.034;A(ell(p,v(0,y,-.02-.02*sinf(i*.35)),v(.017,.014,.018)),BONE);}
 for(int i=0;i<7;i++){float y=.745-i*.031,w=.078+.03*sinf((i+1.2)*.42),z=.058;V q=v(p.x,p.y-y+.35f*(p.z)*.6f,p.z-.005);float k=len(v(q.x/w,q.z/z,0));float r=(k-1)*z; if(i>4&&p.z>.02&&m.x<.03*(i-3))r=1;A(sqrtf(r*r+q.y*q.y)*.75-.0072,BONE);}
 A(cap(p,v(0,.735,.055),v(0,.61,.075),.013,.009),BONE); A(cap(m,v(.01,.765,.045),v(.115,.775,-.005),.011,.012),BONE); A(ell(m,v(.06,.72,-.05),v(.04,.05,.01)),BONE);
 {float d=ell(m,v(.05,.475,-.005),v(.055,.055,.035));d=mx(d,-ell(m,v(.045,.485,.03),v(.032,.03,.03)));A(d*.8,BONE);A(ell(p,v(0,.47,-.02),v(.03,.04,.03)),BONE);}
 for(int s=-1;s<2;s+=2){float a=.58*sw*s+.06,k=a-1.0*mx(0,cosf(ph)*s)-.12;V h=v(s*.062,.455,0),n=v(s*.07,.455-.205*cosf(a),.205*sinf(a)+.02),t=v(s*.068,n.y-.2*cosf(k),n.z+.2*sinf(k));bone(p,h,n,.0155);bone(p,n,t,.013);A(cap(p,add3(n,v(s*.013,-.02,-.01)),add3(t,v(s*.013,.01,-.01)),.005,.005),BONE);A(cap(p,t,add3(t,v(s*.02,-.015,.075)),.013,.011),BONE);}
 V sl=v(-.118,.765,0),sr=v(.118,.765,0),el=v(-.165,.64,.0+.085*sw),hl=v(-.145,.545,.07+.15*sw),er=v(.17,.64,.0-.06*sw),hr=v(.17,.55,.09-.1*sw),t=v(.235,.9,.2-.08*sw);
 if(f==8){er=v(.215,.78,.03);hr=v(.2,.87,.06);t=v(.04,.99,-.12);hl=v(-.17,.66,.16);} if(f==9){er=v(.13,.65,.13);hr=v(.03,.58,.24);t=v(-.27,.4,.36);}
 bone(p,sl,el,.0125);bone(p,el,hl,.0105);bone(p,sr,er,.0125);bone(p,er,hr,.0105);hand(p,hl,nrm(v(.05,-1,.35)),.013,BONE);hand(p,hr,nrm(v(-.3,-.5,.4)),.011,BONE);sword(p,hr,t);
 /* ragged winding sheet over a shoulder and hips */
 {float an=atan2f(p.x,p.z),r=len(v(p.x*.82,0,p.z*1.15));float hem=.33+.07*ns(v(an*4,2,0))+.05*sinf(an*3+1);float d=fabsf(r-.083-.012*sinf(an*8+p.y*9)-(.5-p.y)*(.12+.3*fabsf(sw)*fabsf(cosf(an))))-.004;d=mx(d,mx(hem-p.y,p.y-.505));A(d*.55,PALE);
 float b=fabsf(p.y-.63-p.x*1.05-.02*sinf(p.x*30))-.028;float e=fabsf(len(v(p.x*.8,0,p.z))-.083)-.004;A(mx(b*.6,mx(e,-p.z+.0))*.6,PALE);}
}
static float robe(V p,float top,float r0,float r1,float n,float hemy,float t){float an=atan2f(p.x,p.z),y=cl(p.y/top,0,1);float r=mixf(r0,r1,powf(y,.75));r+=(.012*sinf(an*n+t+p.y*3)+.007*sinf(an*(n*2+1)-p.y*7))*(1.15-y);float hem=hemy*(.35+ns(v(an*5+t,1,0))*1.1);return mx(len(v(p.x,0,p.z*1.25))-r,mx(p.y-top,hem-p.y))*.6;}
static void nun(V p,int f){float ph=f<8?f*.785398f:0,sw=sinf(ph);p.y-=.012*fabsf(cosf(ph))-.012;p.x-=.014*cosf(ph);p.z-=.03*ss(.3,.9,p.y);V m=sx(p);float t=.5*sinf(ph);
 float d=robe(add3(p,v(0,0,.035*(1-ss(0,.4,p.y))*fabsf(sw))),.7,.165,.075,8,.05,t);for(int s=-1;s<2;s+=2){float a=sw*s;V k=v(s*.055,.27,.035+.10*a),q=v(s*.06,.035+.05*mx(0,cosf(ph)*s),.03+.16*a);d=smin(d,cap(p,v(s*.05,.46,.01),k,.055,.05)+.004*sinf(p.x*70),.06);d=smin(d,cap(p,k,v(q.x,.1,q.z*.9),.05,.065)+.004*sinf(p.x*70),.06);A(cap(p,q,add3(q,v(0,-.008,.06)),.021,.015),DARK);}d=smin(d,ell(p,v(0,.7,0),v(.108,.055,.07)),.05);
 V sl=v(-.1,.695,.01),sr=v(.1,.695,.01),el=v(-.165,.56,.06),hl=v(-.2,.5+.012*sw,.17),er=v(.16,.56,.05),hr=v(.2,.52,.15),tip=v(.25,.7,.2);
 if(f==8){er=v(.18,.74,.05);hr=v(.15,.86,.1);tip=v(.0,.98,.2);} if(f==9){er=v(.13,.62,.13);hr=v(.04,.6,.26);tip=v(-.02,.45,.33);}
 float a=smin(smin(cap(p,sl,el,.036,.04),cap(p,el,add3(el,mul(sub(hl,el),.7)),.034,.036),.03),smin(cap(p,sr,er,.036,.04),cap(p,er,add3(er,mul(sub(hr,er),.7)),.034,.036),.03),.02);a+=.004*sinf(p.y*70+p.x*40);d=smin(d,a,.03);
 {float w=ns(v(p.x*26,p.y*17,3))+.4*ns(v(p.x*60,p.y*40,9));float bl=ss(.2,0,fabsf(p.x+.01))*ss(.24,.4,p.y)*ss(.72,.62,p.y);A(d,(p.z>0&&w*bl>.62)?BLOOD:PALE);}
 A(skull(p,v(0,.85,.045),.07,f>7?.3:.08)-.003,BONE); A(ell(m,v(.022,.848,.092),v(.0065,.0065,.006)),GLOW);
 {float an=atan2f(p.x,p.z);float w=ell(p,v(0,.85,.01),v(.068,.088,.062));w=mx(w,-ell(p,v(0,.838,.085),v(.055,.08,.08)));A(w*.8,PALE);
 float o=ell(p,v(0,.865,-.012),v(.094,.108,.082));o=smin(o,cap(m,v(.055,.84,-.02),v(.095,.56+.02*sinf(an*3),-.03),.04,.045),.05);o+=.004*sinf(an*11+p.y*12);o=mx(o,-ell(p,v(0,.84,.1),v(.066,.09,.1)));o=mx(o,-(.0+.045-p.z*.0-ss(.8,.6,p.y)*.0)+(-.0)-.0+(p.z-.05)*1.f*(p.y<.75));A(o*.6,DARK);}
 A(cap(p,el,hl,.013,.012),BONE);A(cap(p,er,hr,.013,.012),BONE);hand(p,hl,nrm(v(0,-1,.2)),.015,BONE);hand(p,hr,nrm(v(-.2,-.7,.5)),.015,BONE);
 {V q=add3(hl,v(.012*cosf(ph),-.075,.015+.03*sw));A(box(p,q,v(.018,.026,.018),.004),GLOW);A(cap(p,add3(q,v(0,.032,0)),add3(q,v(0,.045,0)),.022,.004),DARK);A(box(p,add3(q,v(0,-.031,0)),v(.024,.005,.024),.002),DARK);V k=sx(sub(p,q));k.z=fabsf(k.z);A(cap(k,v(.02,-.03,.02),v(.02,.03,.02),.003,.003),DARK);A(cap(p,add3(q,v(0,.045,0)),hl,.003,.003),DARK);}
 {V dd=nrm(sub(tip,hr));sword(p,hr,add3(hr,mul(dd,.19)));}
}
static void death(V p,int f){float ph=f<8?f*.785398f:0,sw=sinf(ph),t=.6*sinf(ph);p.y-=.012*fabsf(cosf(ph))-.012;p.x-=.018*cosf(ph);V m=sx(p);float an=atan2f(p.x,p.z);
 float d=robe(p,.76,.225,.07,10,.05,t);for(int s=-1;s<2;s+=2){V k=v(s*.07,.3,.06+.11*sw*s);d=smin(d,cap(p,v(s*.05,.5,.01),k,.06,.055),.07);d=smin(d,cap(p,k,v(s*.075,.08,.06+.15*sw*s),.055,.075)+.004*sinf(p.x*60),.07);}d=smin(d,ell(p,v(0,.75,0),v(.125,.05,.07)),.05);
 float s=.03*sinf(ph);V sl=v(-.115,.75,0),sr=v(.115,.75,0),el=v(-.2,.63+s,.05+s),hl=v(-.245,.52+s,.15+2*s),er=v(.2,.63-s,.05-s),hr=v(.245,.52-s,.15-2*s);V dl=nrm(v(-.15,-1,.5)),dr=nrm(v(.15,-1,.5));
 if(f==8){el=v(-.21,.8,.03);hl=v(-.25,.9,.1);er=v(.21,.8,.03);hr=v(.235,.9,.1);dl=nrm(v(-.2,1,.2));dr=nrm(v(.2,1,.2));} if(f==9){el=v(-.16,.7,.14);hl=v(-.1,.66,.27);er=v(.16,.7,.14);hr=v(.1,.66,.27);dl=nrm(v(-.1,.5,.8));dr=nrm(v(.1,.5,.8));}
 float a=smin(smin(cap(p,sl,el,.036,.045),cap(p,el,add3(el,mul(sub(hl,el),.62)),.036,.044),.03),smin(cap(p,sr,er,.036,.045),cap(p,er,add3(er,mul(sub(hr,er),.62)),.036,.044),.03),.02);a+=.005*sinf(p.y*60+p.x*35);d=smin(d,a,.04);
 /* scarlet mantle over a blood-dabbled grave shroud */
 {float open=.035+.10*(.76-p.y);float w=ns(v(p.x*24,p.y*15,5));A(d,(p.z>0&&fabsf(p.x+.01*sinf(p.y*20))<open&&p.y<.74)?(w>.63?BLOOD:PALE):BLOOD);}
 {V r=v(0,.715,.072);V q=sub(p,r);A(cap(p,v(-.075,.745,.06),v(.075,.745,.06),.012,.012),STEEL);}
 A(skull(p,v(0,.87,.05),.078,f>7?.35:.1)-.004,BONE); A(ell(m,v(.0245,.869,.102),v(.0075,.0075,.006)),GLOW);
 {float o=ell(p,v(0,.885,-.01),v(.094,.108,.09));o=smin(o,cap(p,v(0,.95,-.03),v(0,.985,-.07),.045,.01),.05);o=smin(o,cap(m,v(.06,.83,-.01),v(.1,.74,0),.04,.05),.05);o+=.004*sinf(an*9+p.y*20);o=mx(o,-ell(p,v(0,.862,.1),v(.071,.098,.11)));A(o*.65,BLOOD);}
 A(cap(p,el,hl,.016,.013),BONE);A(cap(p,er,hr,.016,.013),BONE);hand(p,hl,dl,.021,BONE);hand(p,hr,dr,.021,BONE);
}
static void garg(V p,int f){V m=sx(p);float r=f==0?0:f==1?.05:.09,e=.008*(ns(mul(p,28))-.5)+.004*(ns(mul(p,70))-.5);
 A(box(p,v(0,.045,0),v(.2,.045,.15),.008)+e,STONE);A(box(p,v(0,.1,0),v(.17,.018,.125),.006)+e,STONE);
 float d=ell(p,v(0,.36+r,.0+r*.3),v(.105,.15+r*.5,.09));d=smin(d,ell(p,v(0,.46+r*1.2,.04),v(.125,.085,.085)),.05);d=smin(d,ell(m,v(.1,.235+r*.4,.02),v(.065,.1+r*.3,.105)),.04);
 d=smin(d,cap(m,v(.115,.2,.1),v(.105,.135,.09),.035,.03),.03);
 float hy=.61+r*1.3,hz=.1+r*.4;d=smin(d,cap(p,v(0,.5+r,.03),v(0,hy,hz-.02),.06,.05),.04);
 float hd=ell(p,v(0,hy,hz),v(.068,.062,.07));hd=smin(hd,cap(p,v(0,hy-.012,hz+.05),v(0,hy-.02,hz+.115),.04,.029),.03);hd=smin(hd,cap(m,v(.012,hy+.022,hz+.062),v(.06,hy+.045,hz+.03),.013,.016),.012);
 hd=smin(hd,cap(p,v(0,hy-.055-r*.35,hz+.02),v(0,hy-.06-r*.55,hz+.09),.032,.02),.015);hd=mx(hd,-ell(m,v(.031,hy+.003,hz+.075),v(.015,.012,.02)));hd=mx(hd,-ell(p,v(0,hy-.042-r*.2,hz+.1),v(.03,.008+r*.2,.05)));
 d=smin(d,hd,.02);for(int i=0;i<3;i++)A(cap(m,v(.006+i*.01,hy-.036,hz+.135-i*.012),v(.006+i*.01,hy-.056,hz+.133-i*.012),.005,.001),STONE);
 d=fminf(d,fminf(cap(m,v(.04,hy+.045,hz),v(.085,hy+.105,hz-.03),.017,.013),cap(m,v(.085,hy+.105,hz-.03),v(.075,hy+.165,hz-.01),.013,.002)));d=fminf(d,cap(m,v(.06,hy+.01,hz-.01),v(.115,hy+.045,hz-.03),.019,.003));
 V sh=v(.115,.47+r*1.2,.04),el=v(.165,.33,.08),ha=v(.09,.17,.135);if(f==1){el=v(.19,.42,.12);ha=v(.12,.36,.22);if(p.x>0){el=v(.21,.53,.08);ha=v(.18,.62,.17);}}if(f==2){el=v(.215,.55,.12);ha=v(.15,.63,.25);}
 d=smin(d,smin(cap(m,sh,el,.036,.027),cap(m,el,ha,.028,.021),.015),.03);d+=e+.003*sinf(p.y*90)*(p.z>0&&m.x<.07&&p.y<.5);A(d*.8,STONE);
 for(int i=0;i<4;i++){V b=add3(ha,v((i-1.5f)*.016,f?.012:-.012,.012));A(cap(m,ha,b,.012,.011),STONE);A(cap(m,b,add3(b,f?v((i-1.5f)*.008,.035,.03):v(0,-.022,.022)),.009,.002),STONE);V q=v(.075+i*.02,.135,.14);A(cap(m,q,add3(q,v(0,-.012,.03)),.011,.002),STONE);}
 /* bat wings: fan of ribs with membrane between them */
 float sp=.17+r*1.35,up=.2+r*1.2;V w0=v(.07,.47+r,-.06),w1=v(.07+sp*.75,.56+up*.95,-.1);A(cap(m,w0,w1,.02,.011),STONE);A(cap(m,w1,v(w1.x+.0,w1.y+.05,-.09),.01,.001),STONE);
 for(int i=0;i<4;i++){float k=i/3.f;V tp=v(.07+sp*(1.25-.75*k*k),.36+r-.1*k+up*(.3-.3*k)+(i==0?.06:0),-.09);A(cap(m,w1,tp,.0085,.004),STONE);if(i<3){float g=(i+1)/3.f;V tq=v(.07+sp*(1.25-.75*g*g),.36+r-.1*g+up*(.3-.3*g),-.09);V a=sub(tp,w1),b=sub(tq,w1),q=sub(m,w1);float dt=a.x*b.y-a.y*b.x,s=(q.x*b.y-q.y*b.x)/dt,u=(a.x*q.y-a.y*q.x)/dt;float lim=s+u-(1-.75f*s*u);float o=mx(mx(-s,-u),lim)*.16;A(mx(o,fabsf(m.z+.095)-.005)*.7,STONE);}}
 A(ell(m,v(.031,hy+.003,hz+.072),v(.009,.007,.008)),f?GLOW:STONE);
}

static void helm(V p,V c,float s){V q=mul(sub(p,c),1/s);V m=sx(q);float d=ell(q,v(0,.1,0),v(.8,1.0,.92));d=smin(d,box(q,v(0,-.45,.12),v(.55,.42,.6),.25),.15);
 d=mx(d,-box(q,v(0,.08,.95),v(.62,.055,.3),.02));d=fminf(d,mx(ell(q,v(0,.1,0),v(.72,.92,.84)),0*d+(q.z<.2)));A(d*s*.8,STEEL);A(ell(q,v(0,.08,.35),v(.6,.3,.35))*s,DARK);A(ell(m,v(.27,.09,.74),v(.09,.045,.05))*s,GLOW);
 A(cap(q,v(0,-.02,.93),v(0,-.75,.78),.05,.05)*s,STEEL);for(int i=0;i<3;i++)A(len(sub(m,v(.22+.1*i,-.4,.75-.05*i)))*s-.035*s,DARK);
 {float a=q.z*-1.f,k=cl((a+.5f)/2.1f,0,1);V c2=v(.08*sinf(k*6),1.05+.55*sinf(k*2.6)-.5*k*k,-(k*2.1-.5));V w=sub(q,c2);w.y*=.8;A((len(w)-(.30-.13*k)-.05*sinf(q.y*17+q.z*21+q.x*13))*s*.5,DARK);}}
static void knight(V p,int f){float ph=f<8?f*.785398f:.8,sw=sinf(ph);p.y-=.012*fabsf(cosf(ph))-.012;p.x-=.016*cosf(ph);p.z-=.03*ss(.45,.95,p.y);V m=sx(p);
 float d=ell(p,v(0,.655,.01),v(.112,.125,.09));d=smin(d,ell(p,v(0,.55,.005),v(.085,.07,.07)),.03);d+=.0025*(fabsf(sinf(p.y*75))>.94);A(d,STEEL);A(ell(m,v(.142,.735,0),v(.062,.055,.062))+.003*sinf(p.y*140),STEEL);
 {float an=atan2f(p.x,p.z),y=ss(.53,.36,p.y);float k=len(v(p.x,0,p.z*1.2))-(.083+.05*y)-.004*sinf(an*12);k=mx(k,mx(p.y-.53,.375+.02*sinf(an*4)-p.y));A(k*.6,BLOOD);}
 A(cap(p,v(-.07,.52,.05),v(.07,.52,.05),.014,.014),DARK);
 for(int s=-1;s<2;s+=2){float a=.52*sw*s+.05,k=a-.8*mx(0,cosf(ph)*s)-.1;V h=v(s*.062,.46,0),n=v(s*.07,.46-.2*cosf(a),.2*sinf(a)+.02),t=v(s*.07,n.y-.2*cosf(k),n.z+.2*sinf(k));A(cap(p,h,n,.048,.036),STEEL);A(ell(p,add3(n,v(0,0,.012)),v(.036,.036,.034)),STEEL);A(cap(p,n,t,.035,.028),STEEL);A(cap(p,add3(t,v(0,-.005,.0)),add3(t,v(s*.012,-.018,.08)),.026,.016),STEEL);}
 V sl=v(-.145,.72,0),sr=v(.145,.72,0),el=v(-.19,.6,.05+.04*sw),hl=v(-.15,.56,.15+.05*sw),er=v(.2,.6,.0-.05*sw),hr=v(.19,.5,.1-.08*sw),t=v(.235,.88,.22-.06*sw);
 if(f==8){er=v(.225,.8,.0);hr=v(.19,.92,.05);t=v(-.06,.99,-.1);}if(f==9){er=v(.14,.62,.14);hr=v(.04,.55,.25);t=v(-.28,.33,.38);}
 A(cap(p,sl,el,.036,.03),STEEL);A(cap(p,el,hl,.031,.026),STEEL);A(cap(p,sr,er,.036,.03),STEEL);A(cap(p,er,hr,.031,.026),STEEL);A(len(sub(p,hr))-.03,STEEL);sword(p,hr,t);
 {V q=sub(p,add3(hl,v(-.015,-.03,.045)));float w=.1*(q.y>-.02?1:sqrtf(mx(0,1-powf((-q.y-.02)/.16,2))));float k=mx(fabsf(q.x)-w,fabsf(q.y+.03)-.15);float z=fabsf(q.z+q.x*q.x*2)-.008;int cr=(fabsf(q.x)<.016||fabsf(q.y-.03)<.016);A(mx(k,z)*.6,k>-.013?STEEL:cr?PALE:BLOOD);}
 helm(p,v(0,.865,.02),.082);}
static void face(V p,V c,float s,int m){V q=mul(sub(p,c),1/s),n=sx(q);float d=ell(q,v(0,0,0),v(.68,.95,.8));d=smin(d,cap(q,v(0,.18,.75),v(0,-.15,.92),.07,.13),.12);d=smin(d,ell(n,v(.32,.24,.62),v(.28,.08,.15)),.1);d=mx(d,-ell(n,v(.28,.1,.82),v(.17,.1,.14)));d=smin(d,ell(n,v(.36,-.18,.5),v(.2,.18,.2)),.15);d=mx(d,-ell(q,v(0,-.42,.8),v(.24,.035,.2)));A(d*s*.8,m);}
static void friar(V p){V m=sx(p);float an=atan2f(p.x,p.z);float d=robe(p,.7,.2,.08,7,.03,1);d=smin(d,ell(p,v(0,.69,-.01),v(.125,.065,.085)),.05);
 V el=v(-.17,.55,.06),hl=v(-.06,.5,.16),er=v(.18,.57,.05),hr=v(.21,.62,.17);d=smin(d,smin(cap(p,v(-.1,.69,0),el,.042,.046),cap(p,el,hl,.046,.058),.03),.03);d=smin(d,smin(cap(p,v(.1,.69,0),er,.042,.046),cap(p,er,hr,.046,.055),.03),.03);A(d,PALE);
 {float k=fabsf(p.y-.5+.01*sinf(an*2))-.011;float r=len(v(p.x,0,p.z*1.2));A(mx(k,r-.145)*.5+.002*sinf(an*40),BONE);A(cap(p,v(.05,.5,.13),v(.06,.3,.18),.009,.011),BONE);}
 face(p,v(0,.845,.045),.075,BONE);A(ell(m,v(.021,.852,.1),v(.007,.005,.005)),DARK);
 {float b=ell(p,v(0,.765,.085),v(.05,.085,.04));b+=.006*sinf(p.x*190+p.y*30);b=mx(b,-ell(p,v(0,.812,.12),v(.02,.007,.03)));A(b*.7,STEEL);}
 {float o=ell(p,v(0,.86,-.01),v(.09,.108,.088));o=smin(o,ell(p,v(0,.745,-.02),v(.12,.05,.09)),.05);o+=.003*sinf(an*8+p.y*30);o=mx(o,-ell(p,v(0,.84,.11),v(.064,.092,.1)));A(o*.65,PALE);}
 hand(p,hl,nrm(v(.4,-.3,.5)),.015,BONE);A(len(sub(p,hr))-.024,BONE);A(cap(p,v(.215,.02,.17),v(.21,.86,.17),.011,.009),DARK);
 {V q=v(.21,.8,.215);A(cap(p,v(.21,.86,.17),v(.21,.86,.215),.006,.006),DARK);A(box(p,q,v(.02,.03,.02),.004),GLOW);A(cap(p,add3(q,v(0,.036,0)),add3(q,v(0,.05,0)),.026,.004),DARK);A(box(p,add3(q,v(0,-.035,0)),v(.026,.006,.026),.002),DARK);V k=sx(sub(p,q));k.z=fabsf(k.z);A(cap(k,v(.021,-.03,.021),v(.021,.03,.021),.004,.004),DARK);}}
static void wander(V p){V m=sx(p);float an=atan2f(p.x,p.z);
 for(int s=-1;s<2;s+=2){A(cap(p,v(s*.05,.4,.0),v(s*.055,.06,.01),.04,.032),DARK);A(cap(p,v(s*.055,.03,.0),v(s*.065,.02,.075),.03,.02),DARK);}
 {float y=cl((p.y-.1)/.65,0,1);float r=mixf(.165,.088,powf(y,.7))+.01*sinf(an*6+p.y*4)*(1-y);float o=len(v(p.x,0,p.z*1.25))-r;float gap=.012+.075*(1-y);o=mx(o,mx(p.y-.76,.12+.03*sinf(an*5)-p.y));if(p.z>0)o=mx(o,gap*(p.y<.62)-fabsf(p.x)*1.f);A(o*.55,DARK);}
 A(ell(p,v(0,.62,.005),v(.075,.16,.062)),BLOOD);for(int i=0;i<4;i++)A(len(sub(p,v(0,.7-i*.05,.068)))-.006,GLOW*0+STEEL);A(ell(p,v(0,.745,.0),v(.118,.04,.07)),DARK);
 {V c=v(0,.775,.05);A(ell(p,c,v(.036,.045,.022))+.003*sinf(p.y*160),PALE);}
 V el=v(-.17,.6,.03),hl=v(-.1,.5,.12),er=v(.2,.63,.06),hr=v(.21,.72,.17);A(cap(p,v(-.11,.73,0),el,.036,.034),DARK);A(cap(p,el,hl,.034,.034),DARK);A(cap(p,v(.11,.73,0),er,.036,.034),DARK);A(cap(p,er,hr,.034,.034),DARK);hand(p,hl,nrm(v(.6,-.4,.2)),.015,PALE);hand(p,hr,nrm(v(.1,.8,.6)),.017,PALE);
 face(p,v(0,.86,.04),.073,PALE);A(ell(m,v(.0205,.866,.093),v(.0085,.0065,.006)),GLOW);A(cap(m,v(.05,.88,.0),v(.062,.76,.0),.028,.02)+.004*sinf(p.y*90),DARK);
 {V q=sub(p,v(0,.915,.025));q.y+=q.z*.12-q.x*q.x*.6;A(mx(len(v(q.x,0,q.z))-.135,fabsf(q.y)-.006)*.7,DARK);A(box(p,v(0,.955,.015),v(.062,.045,.058),.025),DARK);A(mx(fabsf(p.y-.93)-.009,box(p,v(0,.95,.015),v(.066,.05,.062),.02)),BLOOD);}}
static void wheel(V p,int f){V c=v(0,.52,0);p=sub(p,c);float a=f*.19635f;V q=p;
 for(int k=0;k<2;k++){float yw=k?1.05f:-.62f;float cy=cosf(yw),sy=sinf(yw);V w=v(q.x*cy-q.z*sy,q.y,q.x*sy+q.z*cy);float R=k?.245f:.3f;float r=len(v(w.x,w.y,0));float d=len(v((r-R),w.z*.75,0))-.03;d+=.003*sinf(atan2f(w.y,w.x)*32);A(d*.8,BONE);
  float an=atan2f(w.y,w.x)+a*(k?-1:1),st=6.28318f/8;an-=st*floorf(an/st+.5f);V e=v(r*cosf(an)-R,r*sinf(an),fabsf(w.z)-.03);A(ell(e,v(0,0,0),v(.034,.021,.02)),PALE);A(len(sub(e,v(0,0,.016)))-.0125,BLOOD);A(len(sub(e,v(0,0,.025)))-.006,DARK);}
 A(len(q)-.055-.008*ns(add3(mul(q,40),v(0,-f,0))),GLOW);
 V m=sx(q);for(int i=0;i<4;i++){float t=.35+i*.42+.04*sinf(f*.785f);V d=v(sinf(t),cosf(t),-.1);V b=mul(d,.05),e=mul(d,.225-.02*i);V u=sub(m,b);float y=cl(dot(u,nrm(d))/.17,0,1);A((cap(m,b,e,.03,.008)+.004*sinf(dot(u,v(cosf(t),-sinf(t),0))*260))*.7,PALE);}}
static void lect(V p){A(box(p,v(0,.03,0),v(.13,.03,.11),.01),STONE);A(box(p,v(0,.075,0),v(.09,.02,.08),.01),STONE);{float an=atan2f(p.x,p.z);A(mx(len(v(p.x,0,p.z))-.045-.004*sinf(an*8),fabsf(p.y-.27)-.2),STONE);}A(box(p,v(0,.47,0),v(.075,.02,.065),.008),STONE);
 V q=sub(p,v(0,.56,.02));float c=cosf(-.75),s=sinf(-.75);q=v(q.x,q.y*c-q.z*s,q.y*s+q.z*c);A(box(q,v(0,-.012,0),v(.18,.012,.125),.004),DARK);{V m=sx(q);float b=box(m,v(.08,.014+.012*sinf(m.x*18),0),v(.077,.012,.105),.004);int ink=fabsf(sinf(q.z*95))>.8&&m.x>.02&&m.x<.14&&fabsf(q.z)<.085&&ns(v(m.x*70,q.z*30,2))>.33;A(b*.8,ink?DARK:PALE);A(cap(q,v(0,.03,-.1),v(.01,.03,.14),.006,.004),BLOOD);}
 A(cap(p,v(.15,.52,-.05),v(.15,.64,-.05),.017,.016),BONE);A(ell(p,v(.15,.68,-.05),v(.012,.032,.012)),GLOW);A(cap(p,v(.05,.48,-.03),v(.15,.52,-.05),.012,.02),STEEL);}
static int T,F;static float CY=1,SY=0;static float map(V p){p=v(p.x*CY-p.z*SY,p.y,p.x*SY+p.z*CY);D=1;M=0;if(T==0)skeleton(p,F);else if(T==1)nun(p,F);else if(T==2)garg(p,F);else if(T==3)death(p,F);else if(T==4)knight(p,F);else if(T==5)friar(p);else if(T==6)wander(p);else if(T==7)wheel(p,F);else lect(p);return D;}
int main(int ac,char**av){const int W=64,H=96,S=4;int from=atoi(av[1]),to=atoi(av[2]);for(int I=from;I<to;I++){float yaw=0;
 if(I<52){T=I/26;int k=I%26;F=k<24?k&7:k-16;yaw=k<8?.42f:k<16?1.5708f:k<24?3.1416f+.42f:0;}else if(I<55){T=2;F=I-52;}else if(I<65){T=3;F=I-55;yaw=F<8?.22f:0;}else if(I<91){T=4;int k=I-65;F=k<24?k&7:k-16;yaw=k<8?.42f:k<16?1.5708f:k<24?3.1416f+.42f:0;}else if(I<93){T=I-86;F=0;yaw=.18f;}else if(I<97){T=7;F=I-93;}else{T=8;F=0;yaw=.3f;}CY=cosf(yaw);SY=sinf(yaw);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int c[8]={0};float sh[8]={0};
 for(int j=0;j<S;j++)for(int i=0;i<S;i++){V o=v(((x+(i+.5f)/S)/W-.5f)*.6667f,1-(y+(j+.5f)/S)/H,.6);float t=0,d=1;int k;for(k=0;k<110&&t<1.1;k++){d=map(v(o.x,o.y,o.z-t));if(d<.0006)break;t+=d*.75;}if(d>.002)continue;V p=v(o.x,o.y,o.z-t);int m=M;const float e=.0012;
 V N=nrm(v(map(v(p.x+e,p.y,p.z))-map(v(p.x-e,p.y,p.z)),map(v(p.x,p.y+e,p.z))-map(v(p.x,p.y-e,p.z)),map(v(p.x,p.y,p.z+e))-map(v(p.x,p.y,p.z-e))));
 float ao=0,q=1;for(k=1;k<5;k++){float h=.014*k;ao+=(h-map(add3(p,mul(N,h))))*q;q*=.75;}ao=cl(1-ao*11,.12,1);
 V l=nrm(v(-.55,.7,.6));float sd=1;for(float s=.015;s<.3;){float h=map(add3(p,mul(l,s)));sd=fminf(sd,cl(h*22/s*.12f+0,0,1));if(h<.0005){sd=0;break;}s+=mx(h,.008);}
 float L=.16*ao+.74*mx(0,dot(N,l))*(.25+.75*sd)*(.5+.5*ao)+.30*powf(1-mx(0,N.z),2.5)*mx(0,N.x*.7+.4)*ao+.1*mx(0,N.y)*ao;
 float g[8]={0,1.15,.95,1.0,.95,.7,1.2,0};L*=g[m];if(m==GLOW)L=1;if(m==STEEL)L+=.5*powf(mx(0,dot(N,nrm(v(-.3,.4,.9)))),18);if(m==STONE)L*=.8+.4*ns(mul(p,45));if(m==BONE)L*=.86+.24*ns(mul(p,60));c[m]++;sh[m]+=cl(L,0,1);}
 int tot=0,b=0;for(int k=1;k<8;k++){tot+=c[k]*(k==GLOW?1:1);if((k==GLOW?c[k]*3:c[k])>c[b])b=k;}int out=0;if(tot>=S*S*.45f&&b){float L=powf(sh[b]/c[b],.8);out=b*32+(int)cl(L*15+.5f,0,15)*2;}putchar(out);}}
 return 0;}
