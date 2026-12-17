/* The reader and the printed plate use the same geometry and numerical values. */
(function () {
  const red = '#a63735', blue = '#245c95', green = '#346c5c', ink = '#263532', gray = '#526561', grid = '#d8e1dc';
  const paleRed = '#f3ddd7', paleBlue = '#dce9f3', paleGreen = '#dceae0';
  const n = (x, digits = 3) => String(+x.toFixed(digits));
  const xy = p => p.map(a => n(a, 2)).join(',');
  const strokePattern = d => d ? ' stroke-dasharray="' + (typeof d==='string' ? d : '8 5') + '"' : '';
  const line = (a, b, color = ink, dashed = false, width = 2.5) =>
    '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + color + '" stroke-width="' + width + '"' + strokePattern(dashed) + '/>';
  const path = (points, color, fill = 'none', dashed = false, width = 2.7) =>
    '<path d="M' + points.map(xy).join(' L') + (fill === 'none' ? '' : ' Z') + '" fill="' + fill + '" stroke="' + color + '" stroke-width="' + width + '"' + strokePattern(dashed) + '/>';
  const dot = (p, c, open = false) => '<circle cx="' + p[0] + '" cy="' + p[1] + '"' + (open ? ' r="4.4" stroke="' + c + '" stroke-width="1.6" fill="white"' : ' r="3.6" fill="' + c + '"') + '/>';
  const label = (p, s, anchor = 'middle', color = ink, size = 19) => '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="' + anchor + '" fill="' + color + '" font-size="' + size + '">' + String(s).replaceAll('&','&amp;').replaceAll('<','&lt;') + '</text>';
  const key = (x, y, s, col, dashed = false) =>
    line([x,y-6],[x+29,y-6],col,dashed,2.8) + label([x+38,y],s,'start',col,18);
  function plane(id, xlim, ylim, xt, yt, xlabel, ylabel, box = [53, 71, 439, 182]) {
    const [l, t, w, h] = box, [x0, x1] = xlim, [y0, y1] = ylim;
    const pt = (x, y) => [l + (x-x0)*w/(x1-x0), t + (y1-y)*h/(y1-y0)];
    const plot = (fn, col, dashed = false, a = x0, b = x1) => path(Array.from({length: 181}, (_, i) => {
      const x = a + i*(b-a)/180;
      return pt(x, fn(x));
    }), col, 'none', dashed);
    let axes = '<defs><clipPath id="clip-' + id + '"><rect x="' + (l-5) + '" y="' + (t-5) + '" width="' + (w+10) + '" height="' + (h+10) + '"/></clipPath></defs>';
    const tick = x => String(x).replace('-','−');
    for (const x of xt) axes += line(pt(x,y0),pt(x,y1),grid,false,0.9) + label([pt(x,0)[0],t+h+21],tick(x),'middle',gray,17);
    for (const y of yt) axes += line(pt(x0,y),pt(x1,y),grid,false,0.9) + label([l-9,pt(0,y)[1]+5],tick(y),'end',gray,17);
    axes += line(pt(x0,Math.max(y0,0)),pt(x1,Math.max(y0,0)),gray,false,1.3) + line(pt(Math.max(x0,0),y0),pt(Math.max(x0,0),y1),gray,false,1.3);
    axes += label([l,t-12],ylabel,'start',gray,18) + label([l+w,Math.min(302,t+h+53)],xlabel,'end',gray,18);
    return {pt, plot, draw: layers => axes + '<g clip-path="url(#clip-' + id + ')">' + layers + '</g>'};
  }
  const charts = {
    squares: {
      title:'兩個正方形的面積差', caption:'右下的正方形邊長為 x。在它的上方和左方各加寬 2，新增兩個面積為 2x 的矩形，左上角再補一塊面積為 4 的正方形。', control:'小正方形邊長 x', min:1,max:9,step:1,value:5,
      draw(x) {
        const side=209, s=side/(x+2), l=151,t=36, q=s*x, d=2*s;
        const rect=(a,b,w,h,c)=>'<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+ink+'" stroke-width="1.6"/>';
        const bracketY=t+side+28;
        const measure=(x1,x2,s)=>line([x1,bracketY],[x2,bracketY],gray,false,1.4)
          +line([x1,bracketY-4],[x1,bracketY+4],gray,false,1.4)+line([x2,bracketY-4],[x2,bracketY+4],gray,false,1.4)+label([(x1+x2)/2,bracketY+27],s);
        const letters=[
          [l+side,t+side,'A',13,7],[l+side,t,'B',13,0],[l,t,'C',-13,0],[l,t+side,'D',-13,7],
          [l+side,t+d,'E',13,6],[l+d,t+d,'F',10,19],[l+d,t+side,'G',0,20],[l+d,t,'H',0,-9],[l,t+d,'I',-13,6]
        ];
        const vertices=letters.map(([a,b,id,dx,dy])=>dot([a,b],ink)+label([a+dx,b+dy],id,'middle',ink,17)).join('');
        const added='#f3e9df', base='#e4cebd';
        return [rect(l,t,side,side,base)+rect(l+d,t,q,d,added)+rect(l,t,d,d,added)+rect(l,t+d,d,q,added)
          +label([l+d+q/2,t+d+q/2+6],'x²')+label([l+d+q/2,t+d/2+6],'2x')+label([l+d/2,t+d+q/2+6],'2x')+label([l+d/2,t+d/2+6],'4')
          +vertices+measure(l,l+d,'2')+measure(l+d,l+side,'x = '+x), '面積差 = 2 × '+x+' + 2 × '+x+' + 4 = '+(4*x+4)];
      }
    },
    secant: {
      title:'把另一個點移向切點',caption:'拋物線 y = x² 上固定一點 (1, 1)。紅色虛線連接兩點，藍色實線給出固定點的切線。',control:'橫座標的改變 h',min:-1,max:1,step:0.05,value:0.65,
      draw(h) {
        const p=plane('sec',[-0.25,2.2],[-1,4.4],[0,0.5,1,1.5,2],[-1,0,1,2,3,4],'x','y');
        const end=(1+h)**2, start=p.pt(1,1), corner=p.pt(1+h,1), other=p.pt(1+h,end);
        const changes=h===0?'':path([start,corner,other],'#976a3d','#f3e4d4',false,1.2);
        const tags=Math.abs(h)<.28?'':label([p.pt(1+h/2,1)[0],start[1]+(h>0?17:-8)],'Δx','middle',ink,15)
          +label([corner[0]+(h>0?5:-5),p.pt(1,(end+1)/2)[1]+4],'Δy',h>0?'start':'end',ink,15);
        const g=changes+p.plot(x=>x*x,ink)+p.plot(x=>2*x-1,blue)+(h===0?'':p.plot(x=>1+(2+h)*(x-1),red,true)+dot(other,red))+dot(start,blue)+tags;
        return [p.draw(g),h===0?'兩點重合。差商的極限為 2，這是切線斜率。':'h = '+n(h)+'　割線斜率 = 2 + h = '+n(2+h)+'　切線斜率 = 2'];
      }
    },
    risk: {
      title:'平均報酬和確定等值，中間差多少？',caption:'曲線是 u(x) = ln(1 + x)，虛線連接兩種報酬的效用。從弦上的紅點水平移到曲線，就讀到同樣效用對應的確定報酬 xₑ。平均報酬 xₘ 和它相差多少？橫向紅線段就是風險溢酬。',control:'損失機率 p',min:0,max:1,step:0.01,value:0.2,
      draw(pbad) {
        const a=-0.9,b=2.1,u=Math.log1p,mean=pbad*a+(1-pbad)*b, eu=pbad*u(a)+(1-pbad)*u(b),ce=Math.expm1(eu);
        const p=plane('risk',[-0.99,2.26],[-2.55,1.45],[-0.9,0,1,2.1],[-2,-1,0,1],'','Utility u(x)');
        const A=p.pt(a,u(a)), B=p.pt(b,u(b));
        const guides=line(p.pt(-.99,eu),p.pt(ce,eu),gray,'2 5',1.3)
          +line(p.pt(mean,eu),p.pt(ce,eu),red,false,3)
          +line(p.pt(ce,eu),p.pt(ce,-2.55),green,true,1.2)+line(p.pt(mean,eu),p.pt(mean,-2.55),red,true,1.2);
        const C=p.pt(ce,eu);
        const pts=dot(A,ink)+dot(B,ink)+dot(C,green)+dot(p.pt(mean,eu),red);
        const labels=label([A[0]-23,A[1]+19],'P₁','end',ink,17)+label([B[0]-5,B[1]-12],'P₂','end',ink,17)
          +label([A[0],298],'x₁','middle',ink,18)+label([B[0],298],'x₂','middle',ink,18)+label([270,298],'Payoff x','middle',gray,18);
        const levels=line(p.pt(a,0),A,gray,true,1)+line(p.pt(b,0),B,gray,true,1)
          +line(p.pt(0,u(a)),A,gray,true,1)+line(p.pt(0,u(b)),B,gray,true,1);
        const values=label([45,325],'xₑ ≈ '+n(ce,3),'start',green,16)+label([205,325],'xₘ = '+n(mean,3),'start',red,16)
          +label([356,325],'Gap ≈ '+n(mean-ce,3),'start',ink,16);
        return [p.draw(levels+p.plot(u,green)+line(A,B,gray,true)+guides+pts)+labels+values,
          '平均報酬 xₘ = '+n(mean)+'　確定等值 xₑ ≈ '+n(ce)+'　期望效用 yₑ ≈ '+n(eu)+'　風險溢酬 xₘ − xₑ ≈ '+n(mean-ce)];
      }
    },
    restaurant: {
      title:'最適供餐量與開店決策',caption:'藍線表示自行營業比出租多賺多少。虛線標出兩種做法的淨收益相等的水平。改變租場收入時，最高點只會上下移動。它的橫座標告訴你做多少，縱座標告訴你要不要做。',control:'替代用途的淨額 F（萬元）',min:0,max:18,step:.25,value:10,
      draw(f) {
        const p=plane('rest',[0,5],[-20,15],[0,1,2,3,4,5],[-20,-10,0,10],'Meals x (hundreds)','Relative profit (10,000s)');
        const net=x=>-(x**3)+6*x*x-5*x-f, best=2+Math.sqrt(21)/3, peak=net(best);
        return [p.draw(p.plot(net,blue)+p.plot(()=>0,green,true)+dot(p.pt(best,peak),red)+dot(p.pt(0,-f),blue)), '自行營業時最適供餐量約 353 份　相對利潤約 '+n(peak,2)+' 萬元　'+(peak>0?'做午餐較有利':peak<0?'替代用途較有利':'兩個安排一樣好')];
      }
    },
    'riemann-sums': {
      title:'上下和之間，還剩多少空隙？',caption:'把 [0, 1] 等分，用同一個小區間的左端和右端量高度。紅色水平線是下和的頂邊，藍色虛線是上和的頂邊，淡藍部分就是兩者之差。',control:'分割數 n',min:2,max:32,step:1,value:5,
      draw(k) {
        const p=plane('riem',[0,1],[0,1],[0,0.25,0.5,0.75,1],[0,0.25,0.5,0.75,1],'x','Height x²');
        let g='';
        for(let i=0;i<k;i++){const a=i/k,b=(i+1)/k;
          g+=path([p.pt(a,0),p.pt(a,a*a),p.pt(b,a*a),p.pt(b,0)],'#d2a79b',paleRed,false,1)+
            path([p.pt(a,a*a),p.pt(a,b*b),p.pt(b,b*b),p.pt(b,a*a)],'#9fb9cd',paleBlue,false,1)+
            line(p.pt(a,a*a),p.pt(b,a*a),red)+line(p.pt(a,b*b),p.pt(b,b*b),blue,true);}
        return [p.draw(g+p.plot(x=>x*x,ink)), '下和 '+n((k-1)*(2*k-1)/(6*k*k),4)+'　積分 1/3　上和 '+n((k+1)*(2*k+1)/(6*k*k),4)+'　差 1/'+k];
      }
    },
    polygons: {
      title:'正多邊形給圓面積的上下界',caption:'兩個圓的半徑都是 1。內接多邊形由弦圍成，面積為 L；外切多邊形由切線圍成，面積為 U。從左圖走到右圖，邊數加倍。兩個估計留下的差額縮小了多少？',control:'左圖的邊數 n',min:3,max:28,step:1,value:4,
      draw(k) {
        function panel(cx,count) {
          const cy=123,r=66,outer=r/Math.cos(Math.PI/count);
          const poly=(radius,offset)=>Array.from({length:count+1},(_,i)=>{
            const a=(2*i+offset)*Math.PI/count-Math.PI/2;
            return [cx+radius*Math.cos(a),cy+radius*Math.sin(a)];
          });
          const lower=count*Math.sin(2*Math.PI/count)/2, upper=count*Math.tan(Math.PI/count);
          return path(poly(r,0),blue,paleBlue)+'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+ink+'" stroke-width="2.3"/>'+path(poly(outer,1),red,'none',true)+line([cx,cy],[cx,cy-r],gray,true,1.3)
            +label([cx,254],count+' sides','middle',ink,18)
            +label([cx,278],n(lower,5)+' < π < '+n(upper,5),'middle',ink,17)
            +label([cx,303],'U − L ≈ '+n(upper-lower,5),'middle',ink,16);
        }
        const gap=sides=>sides*(Math.tan(Math.PI/sides)-Math.sin(2*Math.PI/sides)/2);
        return [panel(129,k)+panel(391,2*k), '邊數由 '+k+' 加倍到 '+2*k+'，面積差從 '+n(gap(k),5)+' 縮到 '+n(gap(2*k),5)+'。'];
      }
    },
    accumulation: {
      title:'由有號面積讀累積量的增減',caption:'左圖的直線是 f(t) = 2 − t，著色畫到上限 x。軸上方的面積要加，軸下方的面積要減。右圖的藍點記下加減後的總量。在同一個 x 讀兩圖，左圖的高度剛好等於右圖的切線斜率。',control:'積分上限 x',min:0,max:4,step:0.05,value:3,
      draw(x) {
        const a=plane('acc-a',[0,4],[-2,2],[0,2,4],[-2,0,2],'t','Height 2 − t',[39,56,187,189]);
        const b=plane('acc-b',[0,4],[-0.4,2.4],[0,2,4],[0,1,2],'x','Net area F(x)',[297,56,190,189]);
        const poly=(lo,hi,col,fill)=>path([a.pt(lo,0),a.pt(lo,2-lo),a.pt(hi,2-hi),a.pt(hi,0)],col,fill);
        const ochre='#86532d', height=2-x, total=2*x-x*x/2;
        const signs=(x>=.45?label(a.pt(Math.min(x,2)/2,.47),'+','middle',ochre,18):'')
          +(x>=2.6?label(a.pt((2+x)/2,-(x-2)/5),'−','middle',ochre,18):'');
        const left=a.draw(poly(0,Math.min(x,2),ochre,'#f1debf')+(x>2?poly(2,x,ochre,'#e2c39c'):'')
          +a.plot(t=>2-t,ochre)+line(a.pt(x,0),a.pt(x,height),ochre,false,1.5)+signs);
        const tangent=b.plot(t=>total+height*(t-x),blue,true,Math.max(0,x-.65),Math.min(4,x+.65));
        return [left+b.draw(b.plot(t=>2*t-t*t/2,blue)+tangent+dot(b.pt(x,total),blue)), 'x = '+n(x)+'　累積量 F(x) = '+n(total)+'　此處的斜率 F′(x) = '+n(height)];
      }
    },
    'log-taylor': {
      title:'對數曲線在兩個位置的近似誤差',control:'多項式階數 n',min:1,max:12,step:1,value:3,
      caption(k) {
        return '藍線是 ln(1 + x)，紅色虛線是它在原點的 '+k+' 階泰勒多項式。下方兩個絕對誤差分別是兩條曲線在 x = 0.5 和 x = 1.4 的縱向距離。';
      },
      draw(k) {
        const T=x=>{let t=0;for(let i=1;i<=k;i++)t+=(-1)**(i-1)*x**i/i;return t;};
        const p=plane('tay',[-0.75,1.45],[-1.65,1.55],[-0.5,0,0.5,1,1.4],[-1,0,1],'x','Function value');
        return [taylorPlate(p,'ln(1 + x)',Math.log1p,T,x=>x,k), 'n = '+k+'　絕對誤差在 x = 0.5 為 '+n(Math.abs(T(.5)-Math.log1p(.5)),5)+'，在 x = 1.4 為 '+n(Math.abs(T(1.4)-Math.log1p(1.4)),5)];
      }
    },
    'sin-taylor': {
      title:'正弦曲線在原點附近的近似',control:'多項式階數 n',min:1,max:11,step:2,value:7,
      caption(k) {
        if (k===1) return '藍線是正弦曲線，紅色虛線是它在原點的切線 y = x，也就是一階泰勒多項式。';
        return '紅色虛線是正弦函數在原點的 '+k+' 階泰勒多項式。沿橫軸從 0 看到 3，可以比較它和一次近似（綠色點線）各偏離藍色正弦曲線多少。';
      },
      draw(k) {
        const T=x=>{let term=x,sum=x;for(let i=3;i<=k;i+=2){term*=-x*x/(i*(i-1));sum+=term;}return sum;};
        const p=plane('sin',[-4.5,4.5],[-2,2],[-4,-2,0,2,4],[-2,-1,0,1,2],'x (radians)','Function value');
        return [taylorPlate(p,'sin x',Math.sin,T,x=>x,k,-10), 'n = '+k+'　在 x = 3，正弦為 '+n(Math.sin(3),4)+'，多項式為 '+n(T(3),4)];
      }
    },
    'exp-taylor': {
      title:'在 x = 2 比較指數函數與泰勒多項式',control:'多項式階數 n',min:1,max:10,step:1,value:4,
      caption(k) {
        return '藍線是指數函數，紅色虛線是它在原點的 '+k+' 階泰勒多項式。兩條曲線在原點相切；到了 x = 2，紅線仍在藍線下方。';
      },
      draw(k) {
        const T=x=>{let term=1,sum=1;for(let i=1;i<=k;i++){term*=x/i;sum+=term;}return sum;};
        const p=plane('exp',[-2,3],[-2,21],[-2,-1,0,1,2,3],[0,5,10,15,20],'x','Function value');
        return [taylorPlate(p,'eˣ',Math.exp,T,x=>1+x,k), 'n = '+k+'　在 x = 2，指數函數為 '+n(Math.exp(2),5)+'，多項式為 '+n(T(2),5)];
      }
    },
    'limit-paths': {
      title:'沿直線趨近原點都得到 0，沿拋物線呢？',control:'路徑參數 m',min:-2,max:2,step:0.05,value:1,
      caption(m) {
        if (m===0) return '兩條路都化成 y = 0，藍色實線與紅色虛線重合。只要還沒到原點，函數值都是 0，空圈標出的共同極限也是 0。';
        return '橫軸是趨向 0 的 x。沿直線 y = mx，藍色實線趨近 0。沿拋物線 y = mx²，紅色虛線始終停在同一個高度。空圈標出兩條路各自的極限。';
      },
      draw(m) {
        const p=plane('lim',[-1,1],[-.6,.7],[-1,-.5,0,.5,1],[-.5,0,.5],'x','Value along path');
        const alongLine=m===0 ? () => 0 : x => m*x/(x*x+m*m);
        const height=m/(1+m*m);
        const curves=p.plot(alongLine,blue)+p.plot(()=>height,red,true);
        const holes=m===0 ? dot(p.pt(0,0),ink,true) : dot(p.pt(0,0),blue,true)+dot(p.pt(0,height),red,true);
        const shown=n(height);
        const limit=Number(shown)===height ? shown : '約 '+shown;
        const result=m===0 ? 'm = 0　兩條路都沿 x 軸，極限同為 0' :
          'm = '+n(m)+'　直線路徑趨近 0　拋物線路徑趨近 '+limit;
        return [p.draw(curves+holes), result];
      }
    },
    'kkt-cap': {
      title:'工作量上限與最小成本',caption:'工作量非負，兩站合計為 1。第二站至多分到 C，所以可行部分從 (1, 0) 到 (1 − C, C)。以原點為心的等成本圓向外擴張，第一次碰到這條線段的地方就是最適分配。',control:'上限 C',min:0,max:1,step:0.025,value:0.25,
      draw(c) {
        const p=plane('kkt',[-.28,1.15],[-.28,1.15],[0,.5,1],[0,.5,1],'x₁','x₂',[53,37,220,220]);
        const s=Math.min(c,.5),a=1-s,r=Math.hypot(a,s);
        const circle=path(Array.from({length:241},(_,i)=>p.pt(r*Math.cos(i*Math.PI/120),r*Math.sin(i*Math.PI/120))),blue);
        const legend=key(307,65,'Cost circle',blue)+key(307,102,'Cap x₂ = C',red,true)+key(307,139,'Feasible segment',green)
          +dot([321,179],red)+label([345,185],'Optimum','start',red)+label([309,226],'('+n(a)+', '+n(s)+')','start',ink,20);
        return [p.draw(p.plot(x=>1-x,gray,true)+circle+p.plot(()=>c,red,true)+line(p.pt(1-c,c),p.pt(1,0),green,false,4)+dot(p.pt(1,0),green)+dot(p.pt(1-c,c),green)+dot(p.pt(a,s),red))+legend, '最適點 ('+n(a)+', '+n(s)+')　最小值 '+n(a*a+s*s,4)+'　放寬容量的邊際節省 '+n(Math.max(0,2-4*c))];
      }
    }
  };
  function taylorPlate(p,name,f,T,linear,degree,labelOffsetY=16) {
    const curves = (degree===1 ? '' : p.plot(linear,green,'2 5')) + p.plot(f,blue) + p.plot(T,red,true);
    const legend = degree===1
      ? key(55,26,name,blue) + key(223,26,'Linear approximation',red,true)
      : key(44,26,name,blue) + key(202,26,'Linear',green,'2 5') + key(352,26,'Degree '+degree,red,true);
    const center=p.pt(0,f(0));
    return legend + p.draw(curves+dot(center,ink)+label([center[0]-9,center[1]+labelOffsetY],'A','end',ink,16));
  }
  const legends = {
    secant: key(54,26,'Parabola',ink)+key(220,26,'Tangent',blue)+key(363,26,'Secant',red,true),
    risk: key(48,26,'Utility',green)+key(199,26,'Chord',gray,true)+key(335,26,'Risk premium',red),
    restaurant: key(55,26,'Relative profit',blue)+key(281,26,'Alternative use',green,true),
    'riemann-sums': key(54,26,'Height x²',ink)+key(220,26,'Lower sum',red)+key(363,26,'Upper sum',blue,true),
    polygons: key(49,27,'Inscribed',blue)+key(249,27,'Circumscribed',red,true),
    'limit-paths': key(54,26,'Line y = mx',blue)+key(266,26,'Parabola y = mx²',red,true)
  };
  function graphic(id, value) {
    const chart=charts[id], [drawing,result]=chart.draw(value);
    const caption=typeof chart.caption==='function' ? chart.caption(value) : chart.caption;
    const group='<g font-family="BookSerif, Noto Serif TC, PMingLiU, serif" stroke-linecap="round" stroke-linejoin="round">';
    const height=id==='risk'?345:id==='kkt-cap'?325:312;
    return {svg:'<svg xmlns="http://www.w3.org/2000/svg" width="520" height="'+height+'" viewBox="0 0 520 '+height+'" role="img" aria-label="'+chart.title+'"><title>'+chart.title+'</title><desc>'+caption+'</desc>'+group+(legends[id]||'')+drawing+'</g></svg>',
      caption, result:result.replace(/-(?=\d)/g,'−')};
  }
  if(typeof module!=='undefined' && module.exports) {module.exports={charts,graphic};return;}
  for (const fig of document.querySelectorAll('[data-chart]')) {
    const id=fig.dataset.chart, range=fig.querySelector('input');
    range.addEventListener('input',()=>{
      const v=Number(range.value), g=graphic(id,v);
      fig.querySelector('.diagram').innerHTML=g.svg;
      fig.querySelector('output').textContent=n(v).replace('-','−');
      fig.querySelector('.readout').textContent=g.result;
      fig.querySelector('.chart-caption').textContent=g.caption;
    });
  }
  if (document.querySelector('.web-unit')) {
    const scenes = new Map();
    const fmt = (value, digits = 3) => n(value, digits).replace('-', '−');
    function add(plate, scene) {
      if (scenes.has(plate)) throw Error('Duplicate interactive plate: ' + plate);
      scenes.set(plate, scene);
    }
    /* Preserve the exact lettered stops on the two tangent plates. */
(() => {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const colour = {ink: '#263532', blue: '#245c95', red: '#a63735', grey: '#526561', grid: '#d8e1dc'};
  const fmt = (x, places = 2) => Number(x.toFixed(places)).toString().replace('-', '−');
  const measured = x => (Number(x.toFixed(3)) === x ? ' = ' : ' ≈ ') + fmt(x, 3);

  function set(node, attrs) {
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  function shape(parent, name, attrs, words) {
    const node = set(document.createElementNS(svgNS, name), attrs);
    if (words !== undefined) node.textContent = words;
    parent.append(node);
    return node;
  }

  function inkLine(parent, a, b, stroke, width, dash) {
    const line = shape(parent, 'line', {x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke, 'stroke-width': width});
    if (dash) line.setAttribute('stroke-dasharray', dash);
    return line;
  }

  function label(parent, x, y, words, fill = colour.ink, size = 17, align = 'start') {
    return shape(parent, 'text', {x, y, fill, 'font-size': size, 'text-anchor': align}, words);
  }

  function legend(parent, x, words, stroke, dash) {
    inkLine(parent, [x, 21], [x + 23, 21], stroke, 3, dash);
    label(parent, x + 29, 27, words, stroke, 17);
  }

  function plot(id, name, xlim, ylim, xticks, yticks, fn, stroke, domain = xlim) {
    const svg = set(document.createElementNS(svgNS, 'svg'), {
      xmlns: svgNS, width: 510, height: 343, viewBox: '0 0 510 343', role: 'img', 'aria-label': name
    });
    shape(svg, 'title', {}, name);
    const description = shape(svg, 'desc', {});
    const group = shape(svg, 'g', {'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'font-family': 'BookSerif, Noto Serif TC, PMingLiU, serif'});
    const [left, right, top, bottom] = [46, 490, 53, 276];
    const px = x => left + (x - xlim[0]) * (right - left) / (xlim[1] - xlim[0]);
    const py = y => bottom - (y - ylim[0]) * (bottom - top) / (ylim[1] - ylim[0]);
    for (const x of xticks) {
      inkLine(group, [px(x), top], [px(x), bottom], colour.grid, 1);
      label(group, px(x), bottom + 19, fmt(x), colour.grey, 15, 'middle');
    }
    for (const y of yticks) {
      inkLine(group, [left, py(y)], [right, py(y)], colour.grid, 1);
      label(group, left - 8, py(y) + 5, fmt(y), colour.grey, 15, 'end');
    }
    inkLine(group, [left, py(0)], [right, py(0)], colour.grey, 1.25);
    const yAxis = xlim[0] <= 0 && xlim[1] >= 0 ? px(0) : left;
    inkLine(group, [yAxis, top], [yAxis, bottom], colour.grey, 1.25);
    label(group, left, top - 6, 'y', colour.grey, 15);
    label(group, right + 4, bottom + 20, 'x', colour.grey, 15);
    const clipId = 'motion-plot-' + id;
    const defs = shape(svg, 'defs', {});
    const clip = shape(defs, 'clipPath', {id: clipId});
    shape(clip, 'rect', {x: left, y: top, width: right - left, height: bottom - top});
    const field = shape(group, 'g', {'clip-path': 'url(#' + clipId + ')'});
    const path = Array.from({length: 241}, (_, i) => {
      const x = domain[0] + i * (domain[1] - domain[0]) / 240;
      return (i === 0 ? 'M' : 'L') + px(x).toFixed(2) + ' ' + py(fn(x)).toFixed(2);
    }).join(' ');
    shape(field, 'path', {d: path, stroke, fill: 'none', 'stroke-width': 3});
    const metric = label(group, left, 326, '', colour.ink, 20);
    function lineAt(line, x, y, slope) {
      set(line, {x1: left, x2: right, y1: py(y + slope * (xlim[0] - x)), y2: py(y + slope * (xlim[1] - x))});
    }
    function point(x, y, fill, r = 5.4) {
      return shape(field, 'circle', {cx: px(x), cy: py(y), r: r * .8, fill});
    }
    return {svg, group, field, description, metric, px, py, point, lineAt};
  }

  function secantScene() {
    const scene = plot('secant', '從割線到切線', [-0.1, 2.35], [-0.45, 4.9], [0, 1, 2], [0, 1, 2, 3, 4], x => x*x, colour.ink);
    const {group, field, px, py} = scene;
    legend(group, 46, 'y = x²', colour.ink);
    legend(group, 204, 'Secant AB', colour.red, '8 5');
    legend(group, 374, 'Tangent', colour.blue);
    const tangent = inkLine(field, [0,0], [0,0], colour.blue, 2.3);
    scene.lineAt(tangent, 1, 1, 2);
    const guides = shape(field, 'path', {fill: '#f3e4d4', 'fill-opacity': .65, stroke: '#976a3d', 'stroke-width': 1.35});
    const widthTag=label(group, 0, 0, 'Δx', colour.ink, 15, 'middle');
    const heightTag=label(group, 0, 0, 'Δy', colour.ink, 15);
    const secant = inkLine(field, [0,0], [0,0], colour.red, 2.8, '8 5');
    scene.point(1, 1, colour.blue);
    label(group, px(1) - 8, py(1) - 8, 'A', colour.blue, 19, 'end');
    const b = scene.point(2, 4, colour.red);
    const tag = label(group, 0, 0, 'B', colour.red, 19);
    function draw(h) {
      const x = 1+h, y = x*x;
      for (const item of [secant, guides, b, tag]) item.setAttribute('visibility', h === 0 ? 'hidden' : 'visible');
      scene.lineAt(secant, 1, 1, 2+h);
      guides.setAttribute('d', 'M' + px(1) + ' ' + py(1) + 'H' + px(x) + 'V' + py(y) + 'Z');
      set(widthTag,{x:px(1+h/2),y:py(1)+18,visibility:h>.25?'visible':'hidden'});
      set(heightTag,{x:px(x)+5,y:py((y+1)/2)+5,visibility:h>.25?'visible':'hidden'});
      set(b, {cx: px(x), cy: py(y)});
      // As B approaches A, use opposite sides of the rising curves.
      const close = px(x) - px(1) < 45;
      set(tag, {x: px(x) + (close ? 10 : -8), y: py(y) + (close ? 23 : -9),
        'text-anchor': close ? 'start' : 'end'});
      scene.metric.textContent = h === 0 ? 'h = 0  ·  Tangent slope = 2' :
        h < 0.0005 ? '0 < h < 0.001  ·  Secant slope > 2' : 'h' + measured(h) + '  ·  Secant slope' + measured(2+h);
      return h === 0 ? 'B 與 A 重合，差商未定義。先前割線斜率的極限為 2，藍線是過 A 的切線。' :
        'B 的座標約為 (' + fmt(x, 3) + ', ' + fmt(y, 3) + ')，橫移量' + measured(h) + '，升高量' + measured(y-1) + '。';
    }
    return {...scene, draw, duration: 8200, values: [1, 0.5, 0],
      stops: ['(a) 先取兩點', '(b) 移近 A', '(c) 極限位置'],
      caption: '固定拋物線上的 A，讓 B 沿曲線移近。看紅色割線如何轉向藍色切線。'};
  }

  function tangentScene() {
    const f = x => Math.sin(x) + 3*Math.exp(x);
    const derivative = x => Math.cos(x) + 3*Math.exp(x);
    function stationary(seed) {
      let x = seed;
      for (let i = 0; i < 8; i++) x -= derivative(x) / (-Math.sin(x) + 3*Math.exp(x));
      return x;
    }
    const r = stationary(-7.852816), k = stationary(-4.73863), l = stationary(-2);
    const domain = [-8.77,.56];
    const scene = plot('tangent', '沿曲線觀察六個位置的切線', [-9.2,1.05], [-1.65,6.25],
      [-8,-6,-4,-2,0], [-1,0,2,4,6], f, colour.blue, domain);
    const {group, field, px, py} = scene;
    legend(group, 46, 'sin x + 3eˣ', colour.blue);
    legend(group, 280, 'Tangent at P', colour.red, '8 5');
    for (const [x,name,offset] of [[domain[0],'N',-29],[r,'R',-39],[k,'K',-13],[l,'L',21],[domain[1],'M',-11]]) {
      scene.point(x, f(x), colour.blue, 4.2);
      label(group, px(x) - (name === 'K' || name === 'R' ? 12 : 0), py(f(x))+offset, name, colour.blue, 18, 'middle');
    }
    const tangent = inkLine(field, [0,0], [0,0], colour.red, 2.8, '8 5');
    const p = scene.point(0, 0, colour.red);
    const tag = label(group, 0, 0, 'P', colour.red, 18);
    function draw(x) {
      const y = f(x), atR = x === r, atK = x === k;
      const slope = atR || atK ? 0 : derivative(x);
      scene.lineAt(tangent, x, y, slope);
      set(p, {cx: px(x), cy: py(y)});
      set(tag, {x: px(x)+10, y: py(y)+(Math.abs(x-k)<1.2 || Math.abs(x-r)<1.2 ? 25 : -10)});
      scene.metric.textContent = 'x ≈ ' + fmt(x, 4) + '    Tangent slope' + (atR || atK ? ' = 0' : ' ≈ ' + fmt(slope, 4));
      const direction = atR ? '谷底 R，切線水平' : atK ? '山頂 K，切線水平' : slope > 0 ? '往右走，曲線正在上升' : '往右走，曲線正在下降';
      return 'P 的高度約為 ' + fmt(y, 4) + '。' + direction + '。';
    }
    return {...scene, draw, duration: 15200, values: [-8.61,-8.14,r,-6.35,k,-3.04],
      stops: ['(a) 下坡', '(b) 接近谷底', '(c) 谷底 R', '(d) 上坡', '(e) 山頂 K', '(f) 下坡'],
      caption: '讓 P 沿曲線往右走。紅色切線隨 P 改變方向，在谷底 R 與山頂 K 都恰好水平。'};
  }

  for (const [plate, id, create] of [
    ['secant-sequence', 'secant', secantScene],
    ['moving-tangents', 'tangent', tangentScene]
  ]) {
    if (!document.querySelector('[data-plate="'+plate+'"]')) continue;
    const scene = create(), legs = scene.values.length - 1;
    add(plate, {
      id, title: scene.caption, label: '切點與割線的位置', min: 0, max: legs*200, step: 1, initial: 0,
      duration: scene.duration, stops: scene.stops,
      draw(value) {
        // Give the reader time to recognise each panel before leaving it.
        const raw = value / 200, i = Math.min(legs - 1, Math.floor(raw));
        const t = Math.min(1, Math.max(0, (raw - i - 0.12) / 0.76));
        const a = scene.values[i], b = scene.values[i+1];
        const message = scene.draw(t === 1 ? b : a + (b - a) * t);
        scene.description.textContent = scene.metric.textContent + '。' + message;
        return [scene.svg, message, t === 0 ? i : t === 1 ? i+1 : null, scene.metric.textContent];
      }
    });
  }
})();

// Supplementary views for the original area and integration plates.
{
  const pi = Math.PI;
  const samples = (lo, hi, count, point) =>
    Array.from({length: count + 1}, (_, i) => point(lo + (hi - lo) * i / count));
  const ellipse = (x, y, rx, ry, color, fill = 'none', width = 2) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry +
    '" stroke="' + color + '" fill="' + fill + '" stroke-width="' + width + '"/>';
  const bounds = (p, a, b, low, high, color, fill) =>
    path([p.pt(a, low), p.pt(b, low), p.pt(b, high), p.pt(a, high)], color, fill, false, 1);
  const heading = (x, s, color = ink) => label([x, 35], s, 'middle', color, 19);
  const bottom = (x, s, color = ink) => label([x, 292], s, 'middle', color, 19);
  const roundPoint = (x, y, r, angle) => [x + r * Math.cos(angle), y - r * Math.sin(angle)];

  add('triangle-partitions', {
    title:'把三角形底邊分細', label:'等分數 n', min:2, max:36, step:1, initial:6,
    draw(count) {
      const p = plane('area31', [-3,3], [0,6.25], [-3,0,3], [0,3,6], 'x', 'y');
      let layers = path([p.pt(-3,0),p.pt(3,0),p.pt(3,6)], 'none', '#f4e7db');
      for (let i = 0; i < count; i++) {
        const a = -3 + 6*i/count;
        layers += bounds(p,a,a+6/count,0,a+3,red,paleRed);
      }
      layers += p.plot(x => x+3,ink);
      return [heading(260,'y = x + 3') + p.draw(layers),
        '取左端高度，'+count+' 個矩形合計 '+n(18-18/count)+'。三角形面積是 18，還差 '+n(18/count)+'。'];
    }
  });

  add('rectangle-samples', {
    title:'分辨左端取高的高估與低估', label:'等分數 n（偶數）', min:2, max:40, step:2, initial:10,
    draw(count) {
      const p = plane('area32', [-3,3], [0,5], [-3,0,3], [0,2,4], 'x', 'y');
      const width = 6/count;
      let layers = '', total = 0;
      for (let i = 0; i < count; i++) {
        const a = -3 + i*width, h = a*a/2;
        layers += bounds(p,a,a+width,0,h,a<0?blue:red,a<0?paleBlue:paleRed);
        total += h*width;
      }
      return [heading(260,'y = x²/2') + p.draw(layers+p.plot(x=>x*x/2,ink)),
        '同取左端高度，左半邊的藍格高估，右半邊的紅格低估。合計 '+n(total)+'，實際面積是 9。'];
    }
  });

  add('circle-rectangles', {
    title:'把環帶與梯形一起縮窄', label:'環帶寬度（外圓半徑為 1）', min:.02,max:.4,step:.01,initial:.22,
    draw(width) {
      const a = 49/87, b = a+width;
      const p = plane('area34',[0,1],[0,2*pi],[],[],'r','P(r)',[284,78,192,148]);
      let band = path([p.pt(a,0),p.pt(a,2*pi*a),p.pt(b,2*pi*b),p.pt(b,0)],'none',paleGreen);
      for (const [r,c,d] of [[b,blue,true],[a,red,false]]) {
        band += path([p.pt(a,0),p.pt(a,2*pi*r),p.pt(b,2*pi*r),p.pt(b,0)],c,'none',d,2);
      }
      const rings = ellipse(125,156,92,92,ink)+ellipse(125,156,92*b,92*b,blue,paleGreen)
        +ellipse(125,156,92*a,92*a,red,'white')+line([125,156],[217,156],gray,false,1)+dot([125,156],ink);
      return [heading(124,'Annulus')+heading(379,'P(r) = 2πr')+rings+p.draw(band+p.plot(r=>2*pi*r,ink)),
        '內、外周長各乘帶寬，得到下界 '+n(2*pi*a*width)+'、上界 '+n(2*pi*b*width)+'。環帶面積與綠色梯形面積都是 '+n(pi*width*(a+b))+'。'];
    }
  });

  add('circle-sectors', {
    title:'把同一扇形夾在兩個三角形之間', label:'等分扇形數 n', min:4,max:32,step:2,initial:8,
    draw(count) {
      const r = 97, x = 162, y = 156, angle = pi/count;
      const point = (radius,t) => roundPoint(x,y,radius,t);
      const color = count===4?red:blue, fill = count===4?paleRed:paleBlue;
      const outer = samples(0,count,count,i=>point(r/Math.cos(angle),2*i*angle));
      const inner = samples(0,count,count,i=>point(r,(2*i+1)*angle));
      const sector = [[x,y],...samples(-angle,angle,30,t=>point(r,t))];
      const picture = path(outer,color,'none',true,1.6)+ellipse(x,y,r,r,ink)
        +path(inner,color,'none',false,1.6)+path(sector,color,fill,false,1.6)
        +line(point(r,-angle),point(r,angle),color)+dot([x,y],ink);
      const lower = count*Math.sin(2*angle)/2, upper = count*Math.tan(angle);
      return [picture+key(318,117,'Inscribed',color)+key(318,160,'Outer',color,true)
        +label([318,208],'r = 1','start',ink,18)+bottom(260,'L ≤ π ≤ U'),
        count+' 等分時，單位圓的內接面積是 '+n(lower)+'，外切面積是 '+n(upper)+'，上下界相差 '+n(upper-lower)+'。'];
    }
  });

  add('cone-and-integral', {
    title:'從錐尖量到截面', label:'截面位置 a/h', min:0,max:1,step:.01,initial:.57,
    draw(t) {
      const apex=[38,158], center=38+168*t;
      const p=plane('area37',[0,1],[0,1],[],[],'a/h','A(a)/A',[302,83,165,145]);
      const tangent = -15/168;
      const cone = ellipse(206,158,15,78,green,paleGreen)
        +[-1,1].map(s=>line(apex,[206+15*tangent,158+s*78*Math.sqrt(1-tangent*tangent)],ink)).join('')
        +ellipse(center,158,15*t,78*t,green,paleGreen)+line(apex,[229,158],gray,false,1)+dot(apex,ink);
      const guides = line(p.pt(t,0),p.pt(t,t*t),green,true,1.5)+dot(p.pt(t,t*t),green);
      return [heading(132,'Cone section')+cone+p.draw(p.plot(x=>x*x,green)+guides)+bottom(260,'A(a) = A · (a/h)²'),
        '到錐尖的距離是全高的 '+n(t)+' 倍，截面各邊也縮成 '+n(t)+' 倍，面積是底面積的 '+n(t*t,4)+' 倍。'];
    }
  });

  add('sphere-disks', {
    title:'移動球內的截面圓盤', label:'切面位置 x/r', min:-1,max:1,step:.01,initial:.4,
    draw(t) {
      const rad = Math.sqrt(Math.max(0,1-t*t)), cx=145, cy=155, r=96;
      const center=[cx+r*t,cy], top=[center[0],cy-r*rad];
      const p=plane('area38',[-1,1],[0,1],[-1,0,1],[],'x/r','y/r',[303,103,168,84]);
      const curve=samples(0,pi,100,u=>p.pt(Math.cos(u),Math.sin(u)));
      const globe = ellipse(cx,cy,r,r,ink)+ellipse(center[0],cy,12*rad,r*rad,blue,paleBlue)
        +line([cx-r-9,cy],[cx+r+9,cy],gray,false,1)+line(center,top,red,true)+dot(center,red);
      return [heading(135,'Sphere')+heading(385,'Profile')+globe
        +p.draw(path(curve,ink)+line(p.pt(t,0),p.pt(t,rad),red,true)+dot(p.pt(t,rad),red))
        +bottom(260,'A(x) = π(r² − x²)'),
        '圓盤半徑是球半徑的 '+n(rad)+' 倍；截面積是赤道截面積的 '+n(rad*rad)+' 倍。'];
    }
  });

  add('hemisphere-sections', {
    title:'在同一高度比較圓盤與圓環', label:'截面高度 d/R', min:0,max:1,step:.01,initial:.55,
    draw(t) {
      const y0=212, r=90, y=y0-r*t, radius=r*Math.sqrt(Math.max(0,1-t*t));
      const left=131, right=387;
      let g=heading(left,'Hemisphere',blue)+heading(right,'Cylinder − cone',green);
      g+=ellipse(left,y0,r,13,gray)+path(samples(0,pi,80,u=>roundPoint(left,y0,r,u)),ink);
      g+=ellipse(right,y0,r,13,gray)+ellipse(right,y0-r,r,13,gray);
      for(const sign of [-1,1]) {
        g+=line([right+sign*r,y0],[right+sign*r,y0-r],ink)
          +line([right,y0],[right+sign*r,y0-r],gray,true,1.4);
      }
      g+=ellipse(left,y,radius,.14*radius,blue,paleBlue)
        +ellipse(right,y,r,13,green,paleGreen)+ellipse(right,y,r*t,13*t,gray,'white')
        +line([left+r+4,y],[right-r-4,y],gray,true,1)
        +line([left,y],[left+radius,y],blue,false,2)+line([right,y],[right+r*t,y],ink,false,2);
      return [g+bottom(left,'π(R² − d²)',blue)+bottom(right,'πR² − πd²',green),
        '以球半徑為 1，高度 '+n(t)+' 處的圓盤與圓環面積同為 '+n(pi*(1-t*t))+'。右圖扣掉的內圓半徑等於截面高度。'];
    }
  });

  add('sphere-patches', {
    title:'把同一經緯跨度的小片移向北極', label:'小片中心緯度（度）', min:0,max:75,step:1,initial:45,
    draw(degrees) {
      const rad=pi/180, tilt=pi/14, r=104, cx=165, cy=158;
      const low=(degrees-15)*rad, high=(degrees+15)*rad, west=30*rad, east=60*rad;
      function globe(lon,lat) {
        const depth=Math.cos(lat)*Math.cos(lon);
        return [cx+r*Math.cos(lat)*Math.sin(lon),cy-r*(Math.sin(lat)*Math.cos(tilt)-depth*Math.sin(tilt))];
      }
      const front=(lon,lat)=>Math.cos(lat)*Math.cos(lon)*Math.cos(tilt)+Math.sin(lat)*Math.sin(tilt)>=0;
      function graticule(points) {
        let section=[], g='';
        for(const [lon,lat] of points) {
          if(front(lon,lat)) section.push(globe(lon,lat));
          else if(section.length) {g+=path(section,grid,'none',false,1); section=[];}
        }
        return g+(section.length?path(section,grid,'none',false,1):'');
      }
      let g=ellipse(cx,cy,r,r,ink);
      for(let lat=-60;lat<=60;lat+=30) g+=graticule(samples(-pi,pi,140,t=>[t,lat*rad]));
      for(let lon=-180;lon<180;lon+=30) g+=graticule(samples(-pi/2,pi/2,60,t=>[lon*rad,t]));
      const patch=[...samples(west,east,30,t=>globe(t,low)),...samples(low,high,30,t=>globe(east,t)),
        ...samples(east,west,30,t=>globe(t,high)),...samples(high,low,30,t=>globe(west,t))];
      for(const lon of [west,east]) for(const lat of [low,high]) g+=line([cx,cy],globe(lon,lat),gray,true,1.1);
      const area=(east-west)*(Math.sin(high)-Math.sin(low));
      return [g+path(patch,blue,paleBlue,false,2)+dot([cx,cy],ink)+label([cx-13,cy+20],'O')
        +label([305,100],'Latitude','start',gray,17)+label([305,130],(degrees-15)+'° to '+(degrees+15)+'°','start')
        +label([305,179],'Longitude','start',gray,17)+label([305,209],'30° to 60°','start')
        +bottom(260,'ΔA / R² = '+fmt(area,4),blue),
        '這塊球面跨 30 度經度與 30 度緯度。其面積為半徑平方的 '+fmt(area,4)+' 倍。'+(degrees===75?'上緣縮成北極一點，到球心仍是同一個半徑。':'往北移時，緯線縮短，四角到球心的距離仍是同一個半徑。')];
    }
  });

  add('arc-chord-tangent', {
    title:'改變夾角比較弧與兩段長度', label:'角度 θ（弧度）', min:.08,max:1.02,step:.01,initial:.64,
    draw(angle) {
      const r=128, A=[52,250], B=[180,250], C=roundPoint(...A,r,angle);
      const D=[C[0],B[1]], E=[B[0],B[1]-r*Math.tan(angle)];
      const T=[B[0],B[1]-r*Math.tan(angle/2)];
      const g=path([A,B,E,A],ink)+line(A,T,gray,true,1)+line(B,C,blue)+line(C,D,red,true)
        +line(B,E,green)+path(samples(0,angle,50,t=>roundPoint(...A,r,t)),red)
        +path(samples(0,angle,30,t=>roundPoint(...A,33,t)),gray,'none',false,1.2)
        +dot(A,ink)+dot(C,ink)+dot(B,ink)+dot(E,ink)
        +label([A[0]-6,A[1]+23],'A')+label([B[0]+6,B[1]+23],'B')
        +label([C[0]-14,C[1]-5],'C')+label([E[0]+13,E[1]-4],'E')
        +(B[0]-D[0]>24?label([D[0],D[1]+23],'D'):'');
      return [g+heading(260,'AB = AC = 1')+key(285,108,'CD = sin θ',red,true)
        +key(285,151,'Arc BC = θ',red)+key(285,194,'BE = tan θ',green),
        '垂直線段長 '+n(Math.sin(angle),4)+'，圓弧長 '+n(angle,4)+'，切線段長 '+n(Math.tan(angle),4)+'。角度愈小，三個長度的比值愈接近 1。'];
    }
  });

  add('area-increment', {
    title:'把積分上限往左、往右挪', label:'上限的位移 h', min:-1,max:1,step:.01,initial:.8,
    draw(h) {
      const x=4.6, b=x+h;
      const f=t=>{const z=t-3; return .1*z**3+.1*z*z-.1*z+1.9;};
      const y=f(x), yb=f(b);
      // Integrate the cubic exactly after translating its origin to x.
      const slope=.3*(x-3)**2+.2*(x-3)-.1, quadratic=.3*(x-3)+.1;
      const error=h*h*(slope/2+h*(quadratic/3+.025*h));
      const increment=h*y+error;
      const old='#f4e7db', strip='#dcb897', rem='#bc8758';
      const p=plane('area41', [0,6], [0,5.15], [0,2,4,6], [0,2,4], 't','f(t)',[44,76,270,155]);
      const rect=(a,b,lo,hi)=>[p.pt(a,lo),p.pt(a,hi),p.pt(b,hi),p.pt(b,lo)];
      let g=path([p.pt(0,0),...samples(0,x,120,t=>p.pt(t,f(t))),p.pt(x,0)],'none',old);
      if(h!==0) {
        g+=path(rect(x,b,0,y),'#a16b45',strip,false,1)
          +path([p.pt(x,y),...samples(x,b,48,t=>p.pt(t,f(t))),p.pt(b,y)],'none',rem)
          +path([...rect(x,b,y,yb),p.pt(x,y)],blue,'none',true,1.4);
      }
      g+=p.plot(f,ink)+line(p.pt(x,0),p.pt(x,y),gray,true,1.2)+dot(p.pt(x,y),ink);
      let inset=heading(419,'Strip detail');
      if(h!==0) {
        // Fit the two endpoints of the error box, also when the upper limit moves left.
        const lo=Math.min(x,b), minY=Math.min(y,yb);
        const pt=(t,z)=>[347+139*(t-lo)/Math.abs(h),193-95*(z-minY)/Math.abs(yb-y)];
        const curve=samples(x,b,50,t=>pt(t,f(t)));
        inset+=path([pt(x,y),...curve,pt(b,y)],'none',rem)
          +path([pt(x,y),pt(b,y),pt(b,yb),pt(x,yb),pt(x,y)],blue,'none',true,1.4)
          +path(curve,ink)+line(pt(x,y),pt(b,y),'#a16b45',false,2.4)
          +dot(pt(x,y),ink)+label([pt(x,y)[0],222],'x','middle',ink,16)
          +label([pt(b,yb)[0],222],'x + h','middle',ink,16)
          +label([416,252],'R ≈ '+fmt(error,6),'middle',ink,16);
      } else {
        inset+=line([352,162],[483,162],'#a16b45')+dot([418,162],ink)
          +label([418,208],'h = 0')+label([418,240],'R = 0');
      }
      const desc=h===0?'兩個上限重合，增量為 0。此時差商沒有定義，左右極限都是 f(x) = '+fmt(y,4)+'。':
        (h<0?'上限往左，扣去窄帶。':'上限往右，加上窄帶。')+'面積增量 ΔA ≈ '+fmt(increment,5)+'，矩形估計 f(x)h = '+fmt(y*h,6)+'。窄帶的平均高度 ΔA/h ≈ '+fmt(y+error/h,5)+'，比 f(x) = '+fmt(y,4)+(h<0?' 低約 ':' 高約 ')+fmt(Math.abs(error/h),5)+'。';
      return [heading(174,'x = 4.6')+p.draw(g)+inset+bottom(178,'ΔA = f(x)h + R'),desc];
    }
  });

  add('stock-flow', {
    title:'把每分鐘的淨流入累計成水量', label:'經過時間 t（分鐘）', min:0,max:5,step:.05,initial:2,
    draw(t) {
      // Use the water-flow example immediately following the original plate.
      const delta=2*t, base=213, level=base-delta*11;
      let tank=path([[168,level],[352,level],[352,base],[168,base]],'none',paleGreen)
        +path([[168,73],[168,base],[352,base],[352,73]],ink)
        +line([168,level],[352,level],green)+label([260,base+34],'S(t) = '+n(delta)+' L','middle',green);
      for(const [a,b] of [[58,152],[366,460]]) {
        tank+=line([a,142],[b,142],blue)+path([[b-10,136],[b,142],[b-10,148]],blue);
      }
      return [heading(260,'Net inflow = 2 L/min')+tank+label([94,112],'5 L/min','middle',blue)
        +label([424,112],'3 L/min','middle',blue)+bottom(260,'ΔS = (5 − 3)t'),
        '取課文的流率，每分鐘流入 5 公升、流出 3 公升。從空槽算起，經過 '+n(t)+' 分鐘，槽內有 '+n(delta)+' 公升。'];
    }
  });

  add('practice-market-surplus', {
    title:'從第一單位累計買賣雙方的剩餘', label:'已計入的數量（占均衡數量的百分比）', min:0,max:100,step:1,initial:55,
    draw(percent) {
      const p=plane('area44',[0,2.45],[0,2.4],[],[],'q','p',[55,57,411,176]);
      const demand=q=>2.2-1.4*q+.2*q*q, supply=q=>.4+.35*q+.25*q*q;
      const end=percent/100, qmax=(1.4-Math.sqrt(1.4**2-4*.2*2.2))/.4;
      let g=bounds(p,0,1,0,1,gray,'#f5eddb');
      for(const [f,fill] of [[demand,paleBlue],[supply,paleRed]]) {
        g+=path([p.pt(0,1),...samples(0,end,70,t=>p.pt(t,f(t))),p.pt(end,1)],'none',fill);
      }
      g+=p.plot(demand,blue,false,0,qmax)+p.plot(supply,red,true,0,2.13)
        +line(p.pt(0,1),p.pt(1,1),ink,false,1.5)+dot(p.pt(1,1),ink)
        +line(p.pt(end,supply(end)),p.pt(end,demand(end)),ink,false,2);
      return [p.draw(g)+label([44,p.pt(0,1)[1]+5],'p*','end')+label([p.pt(1,0)[0],258],'q*')
        +label(p.pt(2.22,2.19),'S','middle',red)+label(p.pt(2.08,.48),'D','middle',blue)
        +heading(260,'Price fixed at p*'),
        '成交價維持在均衡價。目前從左到右計入均衡數量的 '+percent+'%。藍色累計買方願付價格超過成交價的部分，暖色累計成交價超過供給價格的部分。'];
    }
  });
}

{
  const chart = (id, title, axis, min, max, step, initial, draw) =>
    add(id, {title, label: axis, min, max, step, initial, draw});
  const panel = (id, xr, yr, xt, yt, box, y = 'y') =>
    plane('diffsteps-' + id, xr, yr, xt, yt, 'x', y, box);
  const seg = (p, a, b, color, dash, width) => line(p.pt(...a), p.pt(...b), color, dash, width);
  const rect = (x,y,w,h,fill) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.5"/>';
  const circle = (x,y,r,fill,col) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+col+'" stroke-width="2"/>';

  chart('limit-hole-jump','從兩側走近空圈','與缺口的距離',0.01,0.95,0.01,0.7,d => {
    const a=panel('13a',[0,2],[0.6,4.4],[0,1,2],[1,2,3,4],[37,67,183,165],'f(x)');
    const b=plane('diffsteps-13b',[-1.2,1.2],[-1.4,1.4],[-1,0,1],[-1,0,1],'h','g(h)',[298,67,183,165]);
    let left=a.plot(x=>1+x,blue)+dot(a.pt(1,4),ink);
    let right=seg(b,[-1.2,-1],[0,-1],blue)+seg(b,[0,1],[1.2,1],red,true);
    for(const s of [-1,1]){
      left+=dot(a.pt(1+s*d,2+s*d),blue);
      right+=dot(b.pt(s*d,s),s<0?blue:red);
    }
    left+=dot(a.pt(1,2),blue,true);
    right+=dot(b.pt(0,-1),blue,true)+dot(b.pt(0,1),red,true);
    return [a.draw(left)+b.draw(right),'左圖兩側的高度是 '+n(2-d)+' 與 '+n(2+d)+'，實點的高度仍是 4。右圖則始終相差 2。'];
  });
  chart('growing-rectangle','拆開面積的增量','經過時間 h（秒）',0,1,0.02,0.6,h=>{
    const s=43,x=112,y=250,w=2*s,H=3*s,d=s*h;
    let g=rect(x,y-H,w,H,'white')+label([x+w/2,y-H/2],'6');
    if(h>0) g+=rect(x+w,y-H,d,H,paleBlue)+rect(x,y-H-2*d,w,2*d,paleGreen)+rect(x+w,y-H-2*d,d,2*d,paleRed);
    g+=key(302,100,'3h = '+n(3*h),blue)+key(302,145,'4h = '+n(4*h),green)+key(302,190,'2h² = '+n(2*h*h),red);
    return [g,h===0?'起初的長和寬是 2 與 3，面積是 6。':'面積增加 '+n(7*h+2*h*h)+'，除以時間得到每秒 '+n(7+2*h)+'。把 h 縮小，角落對平均速率的貢獻 2h 也跟著縮小。'];
  });
  chart('log-absolute','移動一對對稱的切點','切點到原點的水平距離',0.35,2.5,0.05,1,a=>{
    const p=panel('17',[-3.1,3.1],[-2.8,1.7],[-3,-2,-1,0,1,2,3],[-2,-1,0,1],[57,66,420,179]);
    let g='';
    for(const s of [-1,1]){
      const t=s*a, h=Math.log(a), lo=s<0?-3.1:Math.exp(-2.8), hi=s<0?-Math.exp(-2.8):3.1;
      g+=p.plot(x=>Math.log(Math.abs(x)),red,false,lo,hi)+p.plot(x=>h+(x-t)/t,blue,true,t-a*.65,t+a*.65)+dot(p.pt(t,h),blue);
    }
    return [p.draw(g)+key(95,28,'ln |x|',red)+key(285,28,'Tangent',blue,true),'兩點一樣高，右支切線的斜率是 '+n(1/a)+'，左支則是 '+n(-1/a)+'。'];
  });
  chart('reciprocal-triangle','交換直角三角形的兩股','直立邊長 Δy',0.25,2,0.05,1.25,h=>{
    const A=[70,232],B=[234,232],C=[234,232-82*h];
    const g=line(A,C,ink)+line(A,B,blue)+line(B,C,red,true)+path([[222,232],[222,220],[234,220]],gray,'none',false,1.2)
      +label([62,255],'A')+label([238,255],'B')+label([244,C[1]-5],'C')
      +label([150,261],'Δx = 2','middle',blue)+label([307,120],'Δy / Δx = '+n(h/2),'start',blue)
      +label([307,167],'Δx / Δy ≈ '+n(2/h),'start',red);
    return [g,'以 AB 為底，斜率是 '+n(h/2)+'；改以 BC 為底，得到它的倒數，約為 '+n(2/h)+'。'];
  });
  chart('inverse-reflection','對調兩個切點的座標','指數曲線切點的橫座標',0.1,1.65,0.05,1,a=>{
    const p=panel('19',[0,3.5],[0,3.5],[0,1,2,3],[1,2,3],[47,54,202,202]);
    const b=2**a,m=b*Math.LN2;
    const g=p.plot(x=>x,gray,'2 4')+p.plot(x=>2**x,red,false,0,Math.log2(3.5))+p.plot(Math.log2,blue,false,1,3.5)
      +seg(p,[a,b],[b,a],gray,'2 4')+p.plot(x=>b+m*(x-a),red,true,a-.56,a+.56)
      +p.plot(x=>a+(x-b)/m,blue,true,b-.56*m,b+.56*m)+dot(p.pt(a,b),red)+dot(p.pt(b,a),blue);
    return [p.draw(g)+key(283,77,'P: y = 2ˣ',red)+key(283,120,'Q: y = log₂ x',blue)+key(283,163,'y = x',gray,'2 4')
      +label([282,211],'P = ('+n(a)+', '+n(b,2)+')','start',red,17)+label([282,243],'Q = ('+n(b,2)+', '+n(a)+')','start',blue,17),
      'P 的切線斜率約 '+n(m)+'，Q 的切線斜率約 '+n(1/m)+'。交換橫縱座標時，斜率也取倒數。'];
  });
  chart('differential-increment','比較微分與實際增量','水平增量 Δx',0,1.3,0.05,1.15,h=>{
    const p=panel('110',[0,2.7],[0,5.85],[0,1,2],[1,3,5],[48,60,295,181]);
    const b=1+h,m=1+2*h;
    const g=p.plot(x=>x*x,green)+p.plot(x=>2*x-1,blue,true)+seg(p,[1,1],[b,1],gray,'2 4')
      +seg(p,[b,1],[b,m],red,false,4)+seg(p,[b,m],[b,b*b],ink,'2 4',3)+dot(p.pt(b,b*b),green)+dot(p.pt(1,1),ink);
    return [p.draw(g)+key(363,84,'y = x²',green)+key(363,120,'Tangent',blue,true)+key(363,156,'dy',red)+key(363,192,'Error',ink,'2 4'),
      '沿切線估得 dy = '+n(2*h)+'，曲線的實際增量是 '+n(2*h+h*h)+'，兩者相差 (Δx)² = '+n(h*h,4)+'。'];
  });
  chart('annulus-increment','改變環帶的寬度','環帶寬 dx（內半徑取 1）',0,0.65,0.01,0.28,h=>{
    const x=156,y=150,r=68,R=r*(1+h);
    return [circle(x,y,R,paleGreen,green)+circle(x,y,r,'#bdd6bb',green)+line([x,y],[x+r,y],ink)
      +line([x+r,y],[x+R,y],green,false,4)+dot([x,y],ink)+label([x+r/2,y-9],'x = 1','middle',ink,16)
      +label([294,110],'dA = 2πx dx','start',green)+label([294,158],'ΔA = dA + π(dx)²','start',ink),
      '環帶面積約 '+n(Math.PI*(2*h+h*h))+'。內圈周長乘帶寬約 '+n(2*Math.PI*h)+'，少算了 '+n(Math.PI*h*h,4)+'。'];
  });
  chart('convex-chord','移動凸曲線上的分點','左端點的權重 t',0,1,0.01,0.4,t=>{
    const p=panel('26',[0,4],[0,4.9],[1,2,3],[1,2,3,4],[49,59,286,184]);
    const f=x=>(x-2)**2+1,x=t+(1-t)*3.5,h=t*2+(1-t)*3.25,A=[1,2],B=[3.5,3.25],M=[x,f(x)];
    let g=p.plot(f,ink)+seg(p,A,B,red)+seg(p,A,M,blue,true)+seg(p,M,B,green,'2 4')
      +seg(p,M,[x,h],gray,'2 4')+dot(p.pt(...A),ink)+dot(p.pt(...B),ink)+dot(p.pt(...M),blue)+dot(p.pt(x,h),red);
    return [p.draw(g)+key(352,80,'Left chord',blue,true)+key(352,120,'Full chord',red)+key(352,160,'Right chord',green,'2 4'),
      '分點 x = '+n(x)+'，曲線高 '+n(f(x))+'，長弦高 '+n(h)+'。'+(t===0||t===1?'分點到了端點，兩個高度相等。':'左弦、長弦、右弦斜率依序為 '+n(x-3)+'、0.5、'+n(x-.5)+'。')];
  });

  // Preserve the three cubic Bézier arcs of the author's mean-value plate.
  const arcs=[
    [[86.816545,487.78086],[142.7358,205.64104],[181.91195,244.3427],[308.76858,310.87444]],
    [[308.76858,310.87444],[396.88195,357.08673],[468.54986,393.65777],[504.51225,354.28204]],
    [[504.51225,354.28204],[578.24389,273.55223],[601.64563,150.10502],[646.2012,41.419752]]
  ];
  const bezier=(points,t)=>{
    let pts=points;
    while(pts.length>1) pts=pts.slice(1).map((b,i)=>b.map((v,j)=>(1-t)*pts[i][j]+t*v));
    return pts[0];
  };
  const derivative=arc=>arc.slice(1).map((b,i)=>b.map((v,j)=>3*(v-arc[i][j])));
  const A=arcs[0][0],B=arcs[2][3],slope=(A[1]-B[1])/(B[0]-A[0]);
  const velocity=derivative(arcs[1]);
  let low=0,high=1;
  for(let i=0;i<44;i++){
    const m=(low+high)/2,[dx,dy]=bezier(velocity,m);
    if(-dy/dx<slope)low=m;else high=m;
  }
  const root=(low+high)/2;
  chart('mean-value','尋找與割線平行的切線','沿中段曲線移動（50 為平行處）',0,100,1,50,v=>{
    const t=v<=50?root*v/50:root+(1-root)*(v-50)/50;
    const p=panel('22',[30,675],[0,570],[],[],[52,64,409,176]);
    const at=([x,y])=>p.pt(x,600-y);
    const [x,y]=bezier(arcs[1],t),[dx,dy]=bezier(velocity,t),m=-dy/dx;
    const curve=arcs.flatMap(arc=>Array.from({length:65},(_,i)=>at(bezier(arc,i/64))));
    let g=path(curve,ink)+line(at(A),at(B),red,true)+line(at([x-96,y+96*m]),at([x+96,y-96*m]),green)
      +dot(at(A),red)+dot(at(B),red)+dot(at([x,y]),green);
    for(const coord of [A,B,[x,y]]){
      const pos=at(coord);g+=line(pos,p.pt(coord[0],0),gray,'2 4',1);
    }
    return [p.draw(g)+label([at(A)[0],267],'a')+label([at(B)[0],267],'b')+label([at([x,y])[0],267],v===50?'ξ':'x')
      +key(70,28,'Secant',red,true)+key(300,28,'Tangent',green),
      v===50?'兩條線平行。此處的瞬時變化率等於整段的平均變化率。':'沿中段曲線移動時，綠切線的斜率'+(m<slope?'小於':'大於')+'紅割線的斜率。'];
  });
}
{
  add('cubic-quartic-tangents',{
    title:'找出切點以外的交點',label:'三次曲線切點的橫座標',min:-0.5,max:1.25,step:0.05,initial:1.25,
    draw(a){
      const p=plane('diffsteps-21',[-5.7,3],[-6.5,4.1],[-5,-3,-1,1,3],[-6,-3,0,3],'x','y');
      const f=x=>.2*x**3+.5*x*x-1.6*x-.5,m=.6*a*a+a-1.6,b=-2.5-2*a;
      const g=p.plot(f,ink)+p.plot(x=>f(a)+m*(x-a),blue,true)+dot(p.pt(a,f(a)),blue)+dot(p.pt(b,f(b)),blue);
      return [p.draw(g)+label([p.pt(a,f(a))[0]+9,p.pt(a,f(a))[1]+19],'A','start',blue)
        +label([p.pt(b,f(b))[0]+8,p.pt(b,f(b))[1]-8],'B','start',blue),
        '在 A（x = '+n(a)+'）作切線，這條直線在 B（x = '+n(b)+'）再次遇見曲線。'];
    }
  });
  add('inflection-tangents',{
    title:'把切點移到反曲點',label:'參數 t',min:-1,max:1,step:.025,initial:0,
    draw(t){
      let svg='';
      for(const right of [false,true]){
        const p=plane('diffsteps-24'+(right?'b':'a'),[-1.22,1.22],[-1.22,1.22],[-1,0,1],[-1,0,1],'x','y',[right?308:52,65,158,158]);
        const point=z=>right?[z**3,z]:[z,z**3];
        const curve=path(Array.from({length:121},(_,i)=>p.pt(...point(-1.1+i*2.2/120))),blue);
        const [x,y]=point(t),u=right?3*t*t:1,v=right?1:3*t*t,length=.53/Math.hypot(u,v);
        svg+=p.draw(curve+line(p.pt(x-length*u,y-length*v),p.pt(x+length*u,y+length*v),t===0?red:gray,t===0,2.5)+dot(p.pt(x,y),t===0?red:ink))
          +label([right?386:131,28],right?'x = y³':'y = x³');
      }
      return [svg,t===0?'兩條曲線都穿過自己的切線。左邊的切線水平；右邊的切線鉛直，沒有有限的斜率。':
        '左邊切線的斜率是 '+n(3*t*t,4)+'，右邊是它的倒數，約 '+n(1/(3*t*t))+'。'];
    }
  });
  add('marginal-crossings',{
    title:'辨別兩個邊際交點',label:'產量 x（原圖右欄）',min:0,max:4.6,step:.05,initial:.65,
    draw(x){
      const m=plane('diffsteps-28m',[0,4.6],[0,9],[0,2,4],[0,3,6,9],'x','MR, MC',[45,71,172,159]);
      const p=plane('diffsteps-28p',[0,4.6],[-2.5,3.7],[0,2,4],[-2,0,2],'x','Profit',[311,71,166,159]);
      const mr=z=>6-.35*z,adv=z=>-.8*(z-.65)*(z-3.65),mc=z=>mr(z)-adv(z);
      const profit=z=>-1-.8*(z**3/3-4.3*z*z/2+.65*3.65*z);
      const g=m.plot(mr,blue)+m.plot(mc,red,true)+line(m.pt(x,mr(x)),m.pt(x,mc(x)),ink,false,2)
        +dot(m.pt(x,mr(x)),blue)+dot(m.pt(x,mc(x)),red);
      const q=p.plot(profit,green)+line(p.pt(x,-2.5),p.pt(x,profit(x)),gray,'2 4',1.2)+dot(p.pt(x,profit(x)),green);
      const comment=Math.abs(x-.65)<1e-6?'此處從下降轉為上升，是利潤的谷底。':Math.abs(x-3.65)<1e-6?'此處從上升轉為下降，是利潤的山頂。':adv(x)>0?'多做一點，利潤會增加。':'多做一點，利潤會減少。';
      return [m.draw(g)+p.draw(q)+key(67,25,'MR',blue)+key(180,25,'MC',red,true)+key(320,25,'Profit',green),
        '產量 '+n(x)+'，MR − MC = '+n(adv(x))+'，利潤約 '+n(profit(x))+'。'+comment];
    }
  });
}
{
  const f=x=>Math.sin(x)+3*Math.exp(x);
  const derivative=x=>Math.cos(x)+3*Math.exp(x);
  function critical(lo,hi){
    for(let k=0;k<48;k++){
      const mid=(lo+hi)/2;
      if(derivative(lo)*derivative(mid)<=0)hi=mid;else lo=mid;
    }
    return (lo+hi)/2;
  }
  const extremes=[-8.77,critical(-8,-7.7),critical(-4.9,-4.5),critical(-2.2,-1.8),.56];
  add('extrema',{
    title:'比較標記點附近的高度',label:'依序選取 N、R、K、L、M',min:1,max:5,step:1,initial:2,
    draw(v){
      const p=plane('diffsteps-14',[-9.18,1],[-1.5,6.15],[],[],'x','f(x)');
      const a=extremes[0],b=extremes[4],x=extremes[v-1],names=['N','R','K','L','M'];
      const u=Math.max(a,x-.48),w=Math.min(b,x+.48);
      let g=p.plot(f,blue,false,a,b)+p.plot(f,green,false,u,w);
      let tags='';
      extremes.forEach((q,i)=>{
        const [cx,cy]=p.pt(q,f(q)); const endpoint=i===0||i===4;
        if(i===v-1)g+='<circle cx="'+cx+'" cy="'+cy+'" r="8" fill="none" stroke="'+green+'" stroke-width="2"/>';
        g+=dot([cx,cy],endpoint?ink:red);
        tags+=label([cx+(i===0?-6:0),cy+(i===1||i===3?25:i===0?-28:-12)],names[i]);
      });
      return [p.draw(g)+tags,'目前選 '+names[v-1]+'，函數值約 '+n(f(x))+'。綠色曲段顯示'+(v===1?'右側':v===5?'左側':'左右兩側')+'可拿來比較的鄰點。'];
    }
  });

  // Coordinates are those of the printed exercise; the slider visits every marked abscissa.
  const knots=[[40,118.18],[101.43,43.64],[177.6,155.45],[303.53,155.45],[347.14,192.73],[408.57,118.18],[470,118.18]];
  const names=['a','x₁','x₂','x₃','x₄','x₅','b'];
  function plateauPoint(v){
    const i=Math.min(5,Math.floor(v/20)),t=v/20-i;
    const [a,b]=knots[i],[c,d]=knots[i+1];
    return [a+(c-a)*t,b+(d-b)*(1-Math.cos(Math.PI*t))/2];
  }
  add('practice-extrema-plateaus',{
    title:'沿曲線觀察平台的鄰點',label:'沿曲線移動觀察點',min:0,max:120,step:1,initial:40,
    draw(v){
      const point=plateauPoint(v), near=[-2,2].map(d=>v+d).filter(z=>z>=0&&z<=120);
      let g=line([40,230],[478,230],gray,false,1.2)+line([40,230],[40,26],gray,false,1.2);
      knots.forEach(([x,y],i)=>{g+=line([x,230],[x,y],gray,'2 5',1)+label([x,256],names[i]);});
      g+=path(Array.from({length:241},(_,i)=>plateauPoint(i/2)),blue);
      g+=line([point[0],230],point,green,'2 4',1.4);
      for(const z of near)g+=dot(plateauPoint(z),gray,true);
      g+=dot(point,green)+label([280,293],'●  Selected point','middle',green,16);
      const which=v%20===0?'現在位於 '+names[v/20]+'。':'';
      return [g,which+'綠點是你正在觀察的位置。看看附近的空圈，再把觀察點移到平台的另一端：判斷極值時，哪些高度得一起比？'];
    }
  });
  const levels=[[2,6,6,true,true],[8,12,4,false,false],[14,18,8,false,true]];
  add('disconnected-constants',{
    title:'沿橫軸查找函數值',label:'橫座標 x',min:2,max:18,step:.25,initial:7,
    draw(x){
      const p=plane('diffsteps-23',[0,20],[0,9],[],[4,6,8],'x','f(x)');
      let g='',marks='',val;
      levels.forEach(([a,b,h,leftOpen,rightOpen],i)=>{
        g+=line(p.pt(a,h),p.pt(b,h),blue);
        for(const [u,open,name] of [[a,leftOpen,'a'],[b,rightOpen,'b']]){
          g+=line(p.pt(u,0),p.pt(u,h),gray,'2 4',1)+dot(p.pt(u,h),blue,open);
          marks+=label([p.pt(u,0)[0],275],name+'₁₂₃'[i]);
        }
        if((x>a||x===a&&!leftOpen)&&(x<b||x===b&&!rightOpen))val=h;
      });
      const end=val===undefined?9:val;
      g+=line(p.pt(x,0),p.pt(x,end),green,'3 5',1.5);
      if(val!==undefined)g+=dot(p.pt(x,val),green);
      return [p.draw(g)+marks,'x = '+n(x)+(val===undefined?' 不在定義域裡，這裡讀不到函數值。':' 時，函數值是 '+val+'。每段內部的導數都是 0，三段的高度卻不同。')];
    }
  });
}

/* A reader-only experiment beside the optional proof. Keep the print numbering. */
{
  const anchor = document.getElementById('newton-exceptions');
  if (anchor) {
    const plate = 'newton-tangents';
    const alpha = Math.sqrt(101);
    const title = '同一個起點，單根與重根各走一步';
    const makePanel = (name, left, y, ticks, expression, f, df, x) => {
      const p = plane('step-' + name, [7,13.5], y, [8,10,12], ticks, 'x', expression, [left,76,180,164]);
      const tx = x - f(x)/df(x);
      const curve = p.plot(f,blue);
      const guide = line(p.pt(alpha,y[0]),p.pt(alpha,y[1]),green,'4 4',1.6);
      const stem = line(p.pt(x,0),p.pt(x,f(x)),gray,'3 3',1.6);
      const tangent = p.plot(s => f(x)+df(x)*(s-x),red,true);
      return p.draw(guide + curve + stem + tangent + dot(p.pt(x,f(x)),blue) + dot(p.pt(tx,0),red));
    };
    const draw = x => {
      const f = u=>u*u-101, g = u=>(u-alpha)**2;
      const g1 = makePanel('simple',50,[-60,80],[-40,0,40,80],'f(x) = x² − 101', f,u=>2*u,x);
      const g2 = makePanel('double',303,[-3,10],[-2,0,4,8],'g(x) = (x − √101)²',g,u=>2*(u-alpha),x);
      const e = x-alpha;
      const note = '從 x = '+fmt(x)+' 出發。左圖的切線交橫軸於 '+fmt(x-f(x)/(2*x),10)+
        ' 附近，誤差約為 '+fmt(e*e/(2*x),11)+'。右圖的交點約為 '+fmt((x+alpha)/2,7)+
        '，誤差約為 '+fmt(Math.abs(e)/2,8)+'，恰好減半。';
      return [key(39,26,'Curve',blue)+key(193,26,'Tangent',red,true)+key(373,26,'Root',green,'4 4')+g1+g2,note];
    };
    const figure = document.createElement('figure');
    figure.dataset.plate = plate;
    const [initial] = draw(8);
    figure.innerHTML = '<div class="diagram static-diagram"><svg viewBox="0 0 520 312" role="img" aria-label="'+title+'">'+
      initial+'</svg></div><figcaption><span class="figno">試一試</span> 從 8 出發，沿紅色切線走到橫軸。兩圖的綠色虛線都標出 √101。把起點移近這條線，哪一個交點趕得比較快？</figcaption>';
    const equation = anchor.nextElementSibling.nextElementSibling;
    (equation?.classList.contains('equation') ? equation : anchor.nextElementSibling).after(figure);
    add(plate, {title,label:'起點 x',min:7.5,max:13,step:.05,initial:8,draw});
  }
}

{
  // All charts use local clip IDs so two sectional views can share one SVG.
  const section = (id, xs, ys, xt, yt, xname, yname, box = [54,65,427,184]) =>
    plane('space-' + id, xs, ys, xt, yt, xname, yname, box);
  const leftBox = [45,70,176,169], rightBox = [306,70,176,169];
  const polarBox = [46,42,215,215];
  const sq = x => x*x;
  const radians = deg => deg*Math.PI/180;
  const samples = (a,b,fn) => Array.from({length:97}, (_,i) => fn(a+(b-a)*i/96));
  const circle = (p,r,color,width=2.6) =>
    path(samples(0,2*Math.PI,t=>p.pt(r*Math.cos(t),r*Math.sin(t))),color,'none',false,width);
  const titlePair = (a,b,ca=ink,cb=ink) =>
    label([133,32],a,'middle',ca,18)+label([394,32],b,'middle',cb,18);
  const arrow = (a,b,col) => {
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    if (len<1) return dot(b,col);
    const ux=dx/len,uy=dy/len,head=Math.min(9,len/2);
    return line(a,b,col,false,2.8)+path([
      [b[0]-head*ux-0.45*head*uy,b[1]-head*uy+0.45*head*ux],b,
      [b[0]-head*ux+0.45*head*uy,b[1]-head*uy-0.45*head*ux]
    ],col,col,false,1);
  };
  const mark = (p,x,y,col) => dot(p.pt(x,y),col);
  const meshBlue = '#5882a3', meshRed = '#ac7266', newLevel = '#426f91';
  // Orthographic view. Explicit bounds keep the camera still as the slider moves.
  const space = (bounds, angle=.58, zscale=.75) => {
    const raw=([x,y,z])=>[x*Math.cos(angle)-y*Math.sin(angle),
      .38*(x*Math.sin(angle)+y*Math.cos(angle))-z*zscale];
    const corners=[];
    for(const x of bounds[0]) for(const y of bounds[1]) for(const z of bounds[2]) corners.push(raw([x,y,z]));
    const us=corners.map(p=>p[0]),vs=corners.map(p=>p[1]);
    const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs);
    const scale=Math.min(292/(u1-u0),238/(v1-v0));
    const pt=p=>{const [u,v]=raw(p);return [165+scale*(u-(u0+u1)/2),156+scale*(v-(v0+v1)/2)];};
    return projected(pt);
  };
  function projected(pt) {
    const trace=(fn,a,b,col,dash=false,width=2.6,count=40)=>path(Array.from({length:count+1},(_,i)=>pt(fn(a+(b-a)*i/count))),col,'none',dash,width);
    const mesh=(fn,xs,ys,col,divisions=7,dash=false)=>{
      let g='';
      for(let i=0;i<=divisions;i++){
        const x=xs[0]+(xs[1]-xs[0])*i/divisions,y=ys[0]+(ys[1]-ys[0])*i/divisions;
        g+=trace(t=>fn(x,t),...ys,col,dash,1.15,14)+trace(t=>fn(t,y),...xs,col,dash,1.15,14);
      }
      return g;
    };
    return {pt,trace,mesh};
  }
  const keys=(...entries)=>entries.map(([s,c,dash],i)=>key(329,87+46*i,s,c,dash)).join('');
  const onGraph=f=>(x,y)=>[x,y,f(x,y)];
  const partial=onGraph((x,y)=>x*x+x*y+y);
  const ringAt=(s,r,z,col)=>s.trace(t=>[r*Math.cos(t),r*Math.sin(t),z],0,2*Math.PI,col);

  add('plane-normal',{title:'在平面上轉動一支切向量',label:'平面內的方向角（度）',min:0,max:360,step:2,initial:40,
    draw(deg){
      const s=space([[-2,2],[-2,2],[-3,3]],-.7,.7),O=s.pt([0,0,0]);
      const x=1.5*Math.cos(radians(deg)),y=1.5*Math.sin(radians(deg));
      return [s.mesh(onGraph((x,y)=>x+y),[-1.5,1.5],[-1.5,1.5],red,4)
        +s.trace(t=>[t,t,-t],-1.5,1.5,ink,true)+arrow(O,s.pt([x,y,x+y]),green)+dot(O,ink)
        +keys(['E₁',red],['normal L',ink,true],['tangent',green]),
        '平面內的向量 ('+fmt(x,2)+', '+fmt(y,2)+', '+fmt(x+y,2)+') 對應 z = x + y。無論轉向哪裡，它與法向量 (1, 1, −1) 的內積都等於 0。'];
    }});
  add('translated-planes',{title:'沿黑色法線平移紅色平面',label:'平面截距 c',min:0,max:5,step:.05,initial:5,
    draw(c){
      const s=space([[-3,2],[-3,2],[-3,7]],-.75,.65);
      const base=onGraph((x,y)=>x+y),offset=(x,y)=>[x-c/3,y-c/3,x+y+c/3];
      return [s.mesh(base,[-1.5,1.5],[-1.5,1.5],red,4)+s.mesh(offset,[-1.5,1.5],[-1.5,1.5],blue,4,true)
        +s.trace(t=>[-t,-t,t],-.7,1.9,ink,true)+dot(s.pt(offset(0,0)),blue)+dot(s.pt([0,0,0]),ink)
        +keys(['E₁: c = 0',red],['z = x + y + c',blue,true],['normal L',ink,true]),
        '沿共同法線平移了 '+fmt(c/Math.sqrt(3))+'。新平面過 ('+fmt(-c/3,2)+', '+fmt(-c/3,2)+', '+fmt(c/3,2)+')，垂直截距是 '+fmt(c)+'。'];
    }});
  add('paraboloid-contours',{title:'升降水平切面，讀出等高圓',label:'水平切面的高度 z',min:0,max:10,step:.1,initial:4,
    draw(z){
      const s=space([[-3.2,3.2],[-3.2,3.2],[0,10]],.58,.56);
      let g='';
      for(const r of [1,2,Math.sqrt(6),Math.sqrt(8),Math.sqrt(10)]) g+=ringAt(s,r,r*r,meshRed);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;g+=s.trace(r=>[r*Math.cos(a),r*Math.sin(a),r*r],0,Math.sqrt(10),meshRed,false,1.5);
      }
      const r=Math.sqrt(z);
      return [g+ringAt(s,r,z,blue)+line(s.pt([0,0,z]),s.pt([r,0,z]),blue)+dot(s.pt([r,0,z]),blue)
        +keys(['z = x² + y²',red],['level circle',blue])+label([329,196],'r = '+fmt(r,2),'start',blue,19),
        '在高度 '+fmt(z)+' 水平切開，圓的半徑是 √z = '+fmt(r)+'。高度為 0 時，截面縮成原點。'];
    }});
  add('limit-surface-paths',{title:'讓兩條路同時走向原點',label:'路徑的橫座標 x',min:-.95,max:0,step:.01,initial:-.26,
    draw(x){
      const s=space([[-1,0],[-1,1],[-.5,.55]],-.65,1.7);
      const straight=t=>[t,t,t/(1+t*t)],bent=t=>[t,t*t,.5];
      const p=section('65',[-1.05,.15],[-1.05,1.05],[-1,0],[-1,0,1],'x','y',[333,65,141,172]);
      return [s.trace(straight,-.95,0,blue)+s.trace(bent,-.95,0,red,true)
        +dot(s.pt(straight(x)),blue,x===0)+dot(s.pt(bent(x)),red,x===0)
        +p.draw(p.plot(t=>t,blue,false,-.95,0)+p.plot(sq,red,true,-.95,0)+dot(p.pt(x,x),blue,x===0)+dot(p.pt(x,x*x),red,x===0))
        +titlePair('surface paths','plan view'),
        x===0?'原點沒有函數值。藍線的極限是 0，紅線的極限是 1/2，所以二變數極限不存在。':
          '藍線沿 y = x，高度是 '+fmt(x/(1+x*x))+'；紅線沿 y = x²，高度一直是 1/2。'];
    }});
  add('partial-surface',{title:'沿鉛直線把水平位置送上曲面',label:'水平位置 x（固定 y = 1.3）',min:-2,max:1,step:.02,initial:-1.4,
    draw(x){
      const s=space([[-2,1.1],[-1,1.65],[-1,4.5]],-.72,.55);
      const P=partial(x,1.3),base=s.pt([x,1.3,0]);
      return [s.mesh(partial,[-2,1],[-1,1.65],meshBlue)+line(base,s.pt(P),gray,true)
        +dot(base,gray,true)+dot(s.pt(P),ink)+keys(['surface',blue],['vertical lift',gray,true])
        +label([329,206],'z = '+fmt(P[2],2),'start',ink),
        '水平位置是 ('+fmt(x)+', 1.3)，曲面上的高度是 '+fmt(P[2],4)+'。把 x 移回 −1.4 就回到課文中的 P。'];
    }});
  add('tangent-plane',{title:'把曲面上的小方塊與切平面疊在一起',label:'觀察方塊的半邊長 h',min:.05,max:.8,step:.01,initial:.55,
    draw(h){
      // Look along the diagonal. The full bowl stays put as the tangent patch contracts.
      const s=projected(([u,v,w])=>[162+86*(u-v),174+26*(u+v)-44*w]);
      const tangent=onGraph((u,v)=>2*u+2*v),surface=onGraph((u,v)=>2*u+2*v+u*u+v*v);
      const trace=t=>surface(t,-t), gapAt=s.pt(tangent(h,-h)),top=s.pt(trace(h));
      return [s.mesh(surface,[-.8,.8],[-.8,.8],meshBlue,7)+s.mesh(tangent,[-h,h],[-h,h],red,4,true)
        +s.trace(t=>tangent(t,-t),-h,h,red,true)+s.trace(trace,-h,h,blue)+line(gapAt,top,green,false,2.6)
        +dot(s.pt([0,0,0]),ink)+keys(['surface',blue],['tangent plane',red,true])
        +key(329,179,'corner gap',green)+label([329,231],'P = (1, 1, 2)','start',ink,18),
        '以 P 為中心，讓 x、y 各變動至多 '+fmt(h)+'。方塊四角的曲面比切平面高 2h² = '+fmt(2*h*h,4)+'，中心的高度差始終為 0。'];
    }});
  const corner = (p,x,y,h,dz,col) =>
    path([p.pt(x,y),p.pt(x+h,y),p.pt(x+h,y+dz)],gray,'none','3 4',1.5)
    +mark(p,x,y,ink)+mark(p,x+h,y+dz,col);

  add('parallel-planes',{title:'沿共同法線量兩個平面的距離',label:'沿法線移動的比例',min:0,max:1,step:.01,initial:1,
    draw(t){
      const p=section('63',[-4,2],[-3,5.5],[-4,-2,0,2],[-2,0,2,4],'u','z',[65,44,150,212.5]);
      const u=-5*Math.SQRT2*t/3,z=5*t/3;
      const O=p.pt(0,0),D=p.pt(-5*Math.SQRT2/3,5/3);
      return [p.draw(p.plot(x=>Math.SQRT2*x,red)+p.plot(x=>Math.SQRT2*x+5,blue,true)
        +line(O,D,gray,'2 4')+line(O,p.pt(u,z),ink)+dot(O,ink)+dot(D,blue,true)+mark(p,u,z,ink))
        +key(258,92,'E₁: z = √2 u',red)+key(258,135,'E₂: z = √2 u + 5',blue,true)
        +key(258,180,'normal',ink),
        '從原點沿法線走了 '+fmt(5*t/Math.sqrt(3))+'；走到藍線時，線段長度正好是 5/√3。'];
    }});

  add('partial-surface-cuts',{title:'沿兩條刀口比較坡度',label:'從 P 出發的座標增量 h',min:-.6,max:.6,step:.02,initial:0,
    draw(h){
      const p=section('68y',[.65,1.95],[.65,2.85],[.8,1.3,1.8],[1,2],'y','z',leftBox);
      const q=section('68x',[-2.05,-.75],[.65,2.85],[-2,-1.4,-.8],[1,2],'x','z',rightBox);
      const fy=y=>1.96-.4*y,fx=x=>x*x+1.3*x+1.3;
      return [titlePair('x = −1.4','y = 1.3',green,red)
        +p.draw(p.plot(fy,green)+mark(p,1.3,1.44,ink)+mark(p,1.3+h,fy(1.3+h),green))
        +q.draw(q.plot(fx,red)+mark(q,-1.4,1.44,ink)+mark(q,-1.4+h,fx(-1.4+h),red)),
        '綠色直線的斜率固定為 −0.4。紅色拋物線走到 x = '+fmt(-1.4+h)+'，當地的切線斜率是 '+fmt(-1.5+2*h)+'。'];
    }});

  add('partial-sections',{title:'把切線估計與實際增量放在一起',label:'從 Q 出發的座標增量 h',min:-.3,max:.3,step:.01,initial:.1,
    draw(h){
      const p=section('69y',[.65,1.35],[5.8,8.3],[.8,1,1.2],[6,7,8],'y','z',leftBox);
      const q=section('69x',[1.65,2.35],[5.2,9.2],[1.8,2,2.2],[6,7,8,9],'x','z',rightBox);
      const dz=5*h+h*h;
      return [titlePair('x = 2','y = 1',green,red)
        +p.draw(p.plot(y=>4+3*y,green)+corner(p,1,7,h,3*h,green))
        +q.draw(q.plot(x=>x*x+x+1,red)+q.plot(x=>7+5*(x-2),blue,true)
          +corner(q,2,7,h,dz,red)+dot(q.pt(2+h,7+5*h),blue,true)),
        '沿 y 的增量是 '+fmt(3*h)+'。沿 x 的實際增量是 '+fmt(dz,4)+'，切線估得 '+fmt(5*h)+'，兩者相差 h² = '+fmt(h*h,4)+'。'];
    }});

  add('tangent-section',{title:'縮短位移，看切平面的誤差',label:'水平位移 t',min:-1,max:1,step:.02,initial:.86,
    draw(t){
      const p=section('611',[-1.15,1.15],[-1.3,6.9],[-1,-.5,0,.5,1],[0,2,4,6],'t','z');
      const L=t=>2+2*Math.SQRT2*t,F=t=>L(t)+t*t;
      return [key(49,26,'surface',blue)+key(202,26,'tangent',red,true)+key(370,26,'gap',green)
        +p.draw(p.plot(F,blue)+p.plot(L,red,true)+line(p.pt(t,L(t)),p.pt(t,F(t)),green,false,4)
          +mark(p,0,2,ink)+mark(p,t,F(t),blue)+dot(p.pt(t,L(t)),red,true)),
        '高度差 t² = '+fmt(t*t,4)+'。'+(t===0?'此時兩點重合；誤差與距離的比值在 t 趨 0 時也趨 0。':'除以水平距離 |t|，得到 '+fmt(Math.abs(t))+'。')];
    }});

  add('slope-direction',{title:'轉動行進方向，讀出起始坡度',label:'方向向量的角度（度）',min:-180,max:180,step:1,initial:-90,
    draw(deg){
      const p=section('612',[-1.5,3.4],[-3.4,1.5],[0,1,2,3],[-3,-2,-1,0,1],'x','y',polarBox);
      const a=radians(deg),u=Math.cos(a),v=Math.sin(a),P=p.pt(1,-1);
      return [p.draw(circle(p,Math.SQRT2,red)+arrow(P,p.pt(3,-3),blue)+arrow(P,p.pt(1+u,-1+v),ink)+dot(P,ink))
        +keys(['level circle',red],['∇f = (2, −2)',blue],['unit v',ink]),
        '單位方向 v = ('+fmt(u,2)+', '+fmt(v,2)+')。方向導數是 2v₁ − 2v₂ = '+fmt(2*u-2*v)+'；藍、黑兩箭頭同向時坡度最大。'];
    }});
  add('gradient-peak',{title:'靠近山頂，看上坡向量縮短',label:'距離山頂的水平距離 r',min:0,max:2.5,step:.025,initial:2,
    draw(r){
      const p=section('613',[-2.6,2.6],[-2.6,2.6],[-2,0,2],[-2,0,2],'x','y',polarBox);
      const x=r*.8,y=-r*.6;
      let g=circle(p,1,grid,1.3)+circle(p,2,grid,1.3);
      for(const a of [-2,-1,0,1,2]) for(const b of [-2,-1,0,1,2]) if(a||b)
        g+=line(p.pt(a,b),p.pt(.72*a,.72*b),paleGreen,false,2.4);
      return [p.draw(g+arrow(p.pt(x,y),p.pt(.6*x,.6*y),green)+mark(p,x,y,ink)+mark(p,0,0,red))
        +keys(['gradient',green])+label([329,145],'z = 4 − 0.2r²','start',ink,18),
        '此處高度是 '+fmt(4-.2*r*r)+'。上坡箭頭指向山頂，梯度長度是 0.4r = '+fmt(.4*r)+'；到頂時梯度為 0。'];
    }});
  add('gradient-valleys',{title:'從兩側的起點沿負梯度下坡',label:'沿下坡路線前進的比例',min:0,max:1,step:.01,initial:.35,
    draw(v){
      const f=(x,y)=>sq(sq(Math.cos(x))+sq(Math.cos(y)));
      const s=space([[-2,2],[-2,2],[0,4]],-.58,.65);
      const t=.38+v*(Math.PI/2-.38);
      let g=s.mesh(onGraph(f),[-2,2],[-2,2],'#d9baa0',9);
      for(const sign of [-1,1]){
        const travel=x=>[x,sign*x,f(x,sign*x)];
        g+=s.trace(travel,.38,Math.PI/2,green,true)+dot(s.pt(travel(Math.PI/2)),red)+dot(s.pt(travel(t)),green,true);
      }
      return [g+keys(['downhill path',green,true],['valley floor',red]),
        '兩條路走到 ('+fmt(t,2)+', ±'+fmt(t,2)+')，高度同為 '+fmt(f(t,t),4)+'。沿線都順著負梯度，終點卻分別在 (π/2, π/2) 與 (π/2, −π/2)。'];
    }});
  add('saddle-surface',{title:'轉動穿過鞍點的截面',label:'截線的水平角度（度）',min:0,max:180,step:1,initial:45,
    draw(deg){
      const s=space([[-1.35,1.35],[-1.35,1.35],[-1.9,1.9]],-.6,.72);
      const f=(x,y)=>x*x-y*y,a=radians(deg),u=Math.cos(a),v=Math.sin(a),k=u*u-v*v;
      return [s.mesh(onGraph(f),[-1.3,1.3],[-1.3,1.3],meshBlue)+s.trace(t=>[t,0,t*t],-1.3,1.3,red)
        +s.trace(t=>[0,t,-t*t],-1.3,1.3,blue,true)+s.trace(t=>[t*u,t*v,k*t*t],-1.3,1.3,ink)
        +dot(s.pt([0,0,0]),red)+keys(['x-axis cut',red],['y-axis cut',blue,true],['rotated cut',ink]),
        '轉動後的黑色截線滿足 z = ('+fmt(k)+')t²。'+(Math.abs(k)<1e-9?'在這個方向上，整條線都與鞍點同高。':k>0?'截線向上彎，原點是這條線的極小點。':'截線向下彎，原點是這條線的極大點。')];
    }});
  add('saddle-sections',{title:'從鞍點沿兩條座標軸走',label:'沿座標軸的位移 t',min:-1.4,max:1.4,step:.02,initial:.9,
    draw(t){
      const p=section('616',[-1.45,1.45],[-2.15,2.15],[-1,0,1],[-2,-1,0,1,2],'t','z');
      return [key(58,28,'x-axis: z = t²',red)+key(280,28,'y-axis: z = −t²',blue,true)
        +p.draw(p.plot(sq,red)+p.plot(x=>-sq(x),blue,true)+line(p.pt(t,-t*t),p.pt(t,t*t),gray,'2 4',1.4)
          +mark(p,0,0,ink)+mark(p,t,t*t,red)+mark(p,t,-t*t,blue)),
        '從原點走相同的距離，沿 x 軸高度是 '+fmt(t*t,4)+'，沿 y 軸高度是 '+fmt(-t*t,4)+'。'];
    }});

  add('surface-normal',{title:'把曲面上的弦端拉回切點',label:'弦端的路徑參數 t',min:0,max:1,step:.01,initial:1,
    draw(t){
      // u=x−1 and v=y−1. Height is relative to P=(1,1,2).
      const project=(u,v,w)=>[175+115*u-68*v,170+34*u+55*v-82*w];
      const surface=(u,v)=>2*u+2*v+u*u+v*v;
      const base=project(0,0,0),end=project(.55*t,-.15*t,.8*t+.325*t*t);
      let mesh='';
      for (const s of [-.38,-.19,0,.19,.38]){
        mesh+=path(samples(-.38,.38,u=>project(u,s,surface(u,s))),meshBlue,'none',false,1.6)
          +path(samples(-.38,.38,v=>project(s,v,surface(s,v))),meshBlue,'none',false,1.6);
      }
      const planeEdge=[[-.32,-.30],[.50,-.30],[.50,.20],[-.32,.20],[-.32,-.30]];
      const outline=path(planeEdge.map(([u,v])=>project(u,v,2*u+2*v)),red,'none',false,1.6);
      const track=path(samples(0,1,s=>project(.55*s,-.15*s,.8*s+.325*s*s)),blue,'none',false,2);
      return [mesh+outline+track+arrow(base,project(-.43,-.43,.215),blue)
        +arrow(base,project(.55,-.15,.8),green)+line(base,end,ink,'4 4',2.5)
        +dot(base,ink)+dot(end,ink,true)
        +key(320,64,'surface path',blue)+key(320,110,'tangent plane',red)
        +key(320,156,'tangent',green)+key(320,202,'chord PB',ink,'4 4'),
        t===0?'B 與 P 重合，弦的方向只能取極限。切向量 (0.55, −0.15, 0.8) 與法向量 (−2, −2, 1) 的內積為 0。':
          'B 的水平位移是 ('+fmt(.55*t)+', '+fmt(-.15*t)+')。弦位移除以 t 後，與法向量的內積是 '+fmt(.325*t,4)+'；縮短弦，這個數趨近 0。'];
    }});

  add('gradient-two-views',{title:'從零等高線沿最陡方向出發',label:'沿單位梯度方向走的距離 t',min:-.7,max:.9,step:.02,initial:0,
    draw(t){
      const p=section('618',[-2.2,1.4],[-.75,2.85],[-2,-1,0,1],[0,1,2],'x','y',polarBox);
      const d=t/Math.SQRT2,x=-1+d,y=.5+d,z=y-x*x/2,P=p.pt(-1,.5);
      return [p.draw((t===0?'':p.plot(x=>x*x/2+z,newLevel,true))+p.plot(x=>x*x/2,red)
        +line(p.pt(-1.6,1.1),p.pt(-.4,-.1),gray,true)+arrow(P,p.pt(0,1.5),blue)+dot(P,ink)+mark(p,x,y,green))
        +keys(['f = 0',red],['gradient at P',blue],['new level',newLevel,true]),
        '從 P = (−1, 1/2) 沿 (1, 1)/√2 走 t，落在高度 '+fmt(z,4)+' 的等高線上。起步的方向導數是 √2，沿途高度為 √2 t − t²/4。'];
    }});
  add('contour-gradient',{title:'沿等高線轉動梯度與切線',label:'圓周角度（度）',min:-180,max:180,step:1,initial:-45,
    draw(deg){
      const p=section('619',[-2.45,2.45],[-2.45,2.45],[-2,0,2],[-2,0,2],'x','y',polarBox);
      const t=radians(deg),u=Math.cos(t),v=Math.sin(t),x=Math.SQRT2*u,y=Math.SQRT2*v;
      const P=p.pt(x,y);
      return [p.draw(circle(p,1,grid,1.4)+circle(p,2,grid,1.4)+circle(p,Math.SQRT2,red)
        +line(p.pt(x-.8*v,y+.8*u),p.pt(x+.8*v,y-.8*u),gray,true)
        +arrow(P,p.pt(x+.81*u,y+.81*v),blue)+dot(P,ink))
        +key(290,88,'f = 2',red)+key(290,135,'tangent',gray,true)+key(290,182,'gradient',blue),
        'P = ('+fmt(x,2)+', '+fmt(y,2)+')。梯度 (2x, 2y) = ('+fmt(2*x,2)+', '+fmt(2*y,2)+') 與切線垂直；藍箭頭按比例縮短。'];
    }});

  add('cost-envelope',{title:'換一個規模，追蹤成本曲線的切點',label:'生產規模 k',min:0,max:2.5,step:.05,initial:1.5,
    draw(k){
      const p=section('620',[0,6],[0,20],[0,1,2,3,4,5,6],[0,5,10,15,20],'q','cost');
      const short=(q,k)=>sq(q-k)+k*k;
      let family='';
      for (const fixed of [0,.5,1,1.5,2,2.5]) family+=path(samples(0,6,q=>p.pt(q,short(q,fixed))),grid,'none',false,1.3);
      return [key(60,26,'short run',blue,true)+key(275,26,'long run',ink)
        +p.draw(family+p.plot(q=>short(q,k),blue,true)+p.plot(q=>q*q/2,ink)+mark(p,2*k,2*k*k,blue)),
        '規模 k = '+fmt(k)+' 的短期曲線在 q = '+fmt(2*k)+' 與長期曲線相切。兩條曲線的平均成本都是 '+fmt(2*k*k,4)+'，斜率都是 '+fmt(2*k)+'。'];
    }});

  add('cosine-surface-stages',{title:'在餘弦曲面上疊入泰勒近似',label:'近似階段（0 原曲面、1 一階、2 二階）',min:0,max:2,step:1,initial:1,
    draw(stage){
      const s=space([[-1.25,1.25],[-1.25,1.25],[-2.2,1.1]],-.52,.68);
      let g=s.mesh(onGraph((x,y)=>Math.cos(x+y)),[-1.25,1.25],[-1.25,1.25],blue,8);
      if(stage) g+=s.mesh(onGraph((x,y)=>stage===1?1:1-sq(x+y)/2),[-1.25,1.25],[-1.25,1.25],stage===1?red:green,5,stage===1);
      return ['<g transform="translate(0 15)">'+g+s.trace(t=>[t,-t,1],-1.25,1.25,ink)+dot(s.pt([0,0,1]),ink)+'</g>'
        +keys(['cos(x + y)',blue],['first order',red,true],['second order',green],['y = −x',ink]),
        ['原曲面在黑線 y = −x 上處處等於 1。','展開點的梯度為 0，紅色的一階近似是水平面 z = 1。','綠色二階曲面向下彎。在黑線 y = −x 上，兩種近似和原曲面都等於 1。'][stage]];
    }});
  add('cosine-section',{title:'沿截線比較兩階泰勒近似',label:'座標和 s = x + y',min:-2,max:2,step:.02,initial:1.5,
    draw(s){
      const p=section('72',[-2.05,2.05],[-1.18,1.2],[-2,-1,0,1,2],[-1,0,1],'s = x + y','z');
      const quadratic=x=>1-x*x/2;
      return [key(48,26,'cos s',blue)+key(195,26,'1',red,'2 4')+key(311,26,'1 − s²/2',green,true)
        +p.draw(p.plot(Math.cos,blue)+p.plot(()=>1,red,'2 4')+p.plot(quadratic,green,true)
          +line(p.pt(s,quadratic(s)),p.pt(s,1),gray,'3 4',1.4)
          +mark(p,s,quadratic(s),green)+mark(p,s,1,red)+mark(p,s,Math.cos(s),blue)),
        '原曲面高度 '+fmt(Math.cos(s),4)+'，一階近似是 1，二階近似是 '+fmt(quadratic(s),4)+'。二階近似和原高度相差 '+fmt(Math.abs(Math.cos(s)-quadratic(s)),5)+'。'];
    }});

  add('stationary-surface',{title:'沿谷線從鞍點走到局部極小點',label:'谷線上的橫座標 x',min:-.4,max:1.9,step:.025,initial:1.5,
    draw(x){
      // v=y+3x/2 measures displacement from the valley, as in the plate.
      const s=space([[-.45,1.95],[-3.7,1.4],[-1.72,1]],.65,.85);
      const valley=x=>x*x*(x-2.25), point=(u,v)=>[u,v-1.5*u,valley(u)+v*v];
      const g=s.mesh(point,[-.4,1.9],[-.8,.8],meshRed,8)+s.trace(u=>point(u,0),-.4,1.9,ink);
      return [g+s.trace(v=>point(x,v),-.8,.8,gray,true)+dot(s.pt(point(0,0)),red)
        +dot(s.pt(point(1.5,0)),blue)+dot(s.pt(point(x,0)),ink,true)
        +keys(['y = −3x/2',ink],['fixed x',gray,true],['A: saddle',red],['B: minimum',blue]),
        '谷線上 y = '+fmt(-1.5*x)+'，高度 '+fmt(valley(x),4)+'。在目前位置固定 x，沿 y 前後走 h，高度就增加 h²；沿黑線走則會經過 A 和 B。'];
    }});
  add('stationary-sections',{title:'從兩個駐點走相同的座標增量',label:'截線上的座標增量 h',min:-.5,max:.5,step:.01,initial:.35,
    draw(h){
      const p=section('74a',[-.65,2.12],[-2.15,.65],[0,1,2],[-2,-1,0],'x','f',leftBox);
      const q=section('74b',[-.62,.62],[-2.15,.65],[-.5,0,.5],[-2,-1,0],'Δy','f',rightBox);
      const f=x=>x*x*(x-2.25),base=-27/16;
      const movement=(p,a,fa,b,fb,color)=>dot(p.pt(a,fa),color,true)+mark(p,b,fb,color);
      return [titlePair('y = −3x/2','x fixed')
        +p.draw(p.plot(f,ink)+movement(p,0,0,h,f(h),red)+movement(p,1.5,base,1.5+h,f(1.5+h),blue))
        +q.draw(q.plot(sq,red)+q.plot(x=>sq(x)+base,blue,true)
          +movement(q,0,0,h,h*h,red)+movement(q,0,base,h,h*h+base,blue)),
        '左圖令 Δx = h，右圖令 Δy = h。紅點 A 的高度改變分別為 '+fmt(f(h),4)+'、'+fmt(h*h,4)+'；藍點 B 則是 '+fmt(f(1.5+h)-base,4)+'、'+fmt(h*h,4)+'。'];
    }});

  add('lagrange-circle',{title:'在圓周上比較目標與約束梯度',label:'半徑與 x 軸的夾角（度）',min:0,max:360,step:1,initial:45,
    draw(deg){
      const p=section('75',[-5.2,5.2],[-5.2,5.2],[-3,0,3],[-3,0,3],'x','y',polarBox);
      const a=radians(deg),x=3*Math.cos(a),y=3*Math.sin(a),P=p.pt(x,y);
      let g=circle(p,3,blue);
      for(const k of [-4.5,4.5]) for(const s of [-1,1])
        g+=path(samples(1.1,4,u=>p.pt(s*u,k/(s*u))),k>0?red:green,'none',k>0?true:'2 4',1.8);
      return [p.draw(g+arrow(P,p.pt(x+.64*x,y+.64*y),blue)+arrow(P,p.pt(x+.32*y,y+.32*x),red)+dot(P,ink))
        +keys(['∇g = (2x, 2y)',blue],['∇f = (y, x)',red])+label([329,198],'f = xy','start',ink),
        '目標值 xy = '+fmt(x*y)+'。兩支箭頭用同一比例縮短；'+(Math.abs(x*x-y*y)<1e-8?'此處兩個梯度平行，目標等高線與圓相切。':'此處兩個梯度不平行，沿圓周移動仍有一階變化。')];
    }});
  add('circle-extrema',{title:'沿圓周尋找最高與最低等高線',label:'圓周角度（度）',min:0,max:360,step:1,initial:45,
    draw(deg){
      const p=section('76',[-2.45,2.45],[-2.45,2.45],[-2,0,2],[-2,0,2],'x','y',polarBox);
      let layers=circle(p,2,blue);
      for (const sign of [-1,1]){
        layers+=path(samples(-1.25,1.25,u=>p.pt(sign*Math.sqrt(4+u*u),u)),red,'none',true)
          +path(samples(-1.25,1.25,u=>p.pt(u,sign*Math.sqrt(4+u*u))),green,'none','2 4')
          +mark(p,2*sign,0,red)+mark(p,0,2*sign,green);
      }
      const t=radians(deg),x=2*Math.cos(t),y=2*Math.sin(t);
      return [p.draw(layers+line(p.pt(0,0),p.pt(x,y),gray,'3 4',1.5)+mark(p,x,y,ink))
        +key(288,86,'x² + y² = 4',blue)+key(288,134,'f = 4',red,true)+key(288,182,'f = −4',green,'2 4'),
        '目前在 ('+fmt(x,2)+', '+fmt(y,2)+')，目標值 x² − y² = '+fmt(x*x-y*y,3)+'。左右兩端取得最大值 4，上下兩端取得最小值 −4。'];
    }});

  add('kkt-cusp',{title:'沿可行區域的上緣走向尖端',label:'水平位置 x₁',min:0,max:1,step:.01,initial:1,
    draw(x){
      const p=section('78',[-.08,1.25],[-.32,1.4],[0,.5,1],[0,.5,1],'x₁','x₂',[47,48,240,203]);
      const top=x=>(1-x)**3,y=top(x);
      const area=path([...samples(-.08,1,t=>p.pt(t,top(t))),p.pt(-.08,0)],'none',paleBlue);
      const P=p.pt(x,y),A=p.pt(1,0);
      const normal=[3*(1-x)**2,1],len=Math.hypot(...normal);
      // One data-coordinate scale for both components preserves the direction.
      const tip=p.pt(x+.22*normal[0]/len,y+.22/len);
      const active=x===1?arrow(A,p.pt(1,-.22),green)+arrow(A,p.pt(.77,0),red):'';
      return [p.draw(area+p.plot(top,blue)+line(p.pt(-.08,0),p.pt(1.25,0),ink)+arrow(P,tip,blue)+active+dot(P,ink))
        +key(314,84,'∇g₁',blue)+key(314,132,'∇g₂ at A',green)+key(314,180,'∇f at A',red),
        '上緣的約束梯度是 ('+fmt(normal[0])+', 1)。'+(x===1?'在尖端 A，兩個約束梯度均為鉛直方向，線性組合無法抵消水平的目標梯度。':'向右靠近 A 時，藍箭頭的水平分量趨 0，目標值 −x₁ 也繼續降低。')];
    }});
}

{
  // Near the expansion point, subtracting two almost equal heights loses the remainder.
  // Accumulate the omitted terms directly wherever the series converges rapidly.
  function remainder(kind,x,exact,approx){
    if(x===0)return 0;
    if(kind==='log'&&Math.abs(x)>.65)return exact-approx;
    let term;
    if(kind==='log')term=x**13/13;
    if(kind==='sin')term=x**13/6227020800;
    if(kind==='exp')term=x**11/39916800;
    let sum=term;
    for(let j=kind==='exp'?11:13; ;){
      if(kind==='log'){term*=-x*j/(j+1);j++;}
      if(kind==='sin'){term*=-x*x/((j+1)*(j+2));j+=2;}
      if(kind==='exp'){term*=x/(j+1);j++;}
      const next=sum+term;
      if(next===sum)return sum;
      sum=next;
    }
  }

  function formatGap(value){
    if(value===0)return '0';
    if(Math.abs(value)>=.001)return Number(value.toPrecision(4)).toString();
    const [base,exponent]=value.toExponential(2).split('e');
    return base+' × 10^('+Number(exponent)+')';
  }

  const plates=[
    {kind:'log',name:'ln(1 + x)',degree:12,fun:Math.log1p,
      xr:[-.95,1.4],yr:[-3.2,1.2],xt:[-.5,0,.5,1],yt:[-3,-2,-1,0,1],initial:1.35},
    {kind:'sin',name:'sin x',degree:11,fun:Math.sin,
      xr:[-5.6,5.6],yr:[-1.6,1.6],xt:[-4,-2,0,2,4],yt:[-1,0,1],initial:5.5},
    {kind:'exp',name:'exp x',degree:10,fun:Math.exp,
      xr:[-5.2,1.4],yr:[-.35,4.5],xt:[-5,-3,-1,0,1],yt:[0,1,2,3,4],initial:-5}
  ];
  for(const {kind,name,degree,fun,xr,yr,xt,yt,initial} of plates){
    const coefficients=[];
    let factorial=1;
    for(let j=0;j<=degree;j++){
      if(j>0)factorial*=j;
      if(kind==='log')coefficients.push(j===0?0:(-1)**(j-1)/j);
      if(kind==='sin')coefficients.push(j%2?(-1)**((j-1)/2)/factorial:0);
      if(kind==='exp')coefficients.push(1/factorial);
    }
    const polynomial=x=>coefficients.reduceRight((sum,coef)=>sum*x+coef,0);
    add('taylor-'+kind+'-stages',{
      title:'沿曲線比較'+degree+'階近似的誤差',label:'取樣點 x',min:xr[0],max:xr[1],step:.05,initial,
      draw(x){
        const p=plane('steps-taylor-'+kind,xr,yr,xt,yt,'x','y',[55,65,415,176]);
        const exact=fun(x),approx=polynomial(x),gap=remainder(kind,x,exact,approx);
        const a=p.pt(x,exact),b=p.pt(x,approx);
        const guide=line(p.pt(x,yr[0]),p.pt(x,yr[1]),gray,'2 5',1.2);
        const curves=p.plot(fun,blue)+p.plot(polynomial,red,true);
        const marks=line(a,b,ink,false,3)+dot(b,red,true)+dot(a,blue);
        const svg=p.draw(guide+curves+marks)+key(72,30,name,blue)+key(283,30,'T'+degree+'(x)',red,true);
        const heights='x = '+n(x,2)+'，原函數值約 '+n(exact,5)+'，多項式值約 '+n(approx,5)+'。';
        return [svg,heights+(x===0?'這裡是展開中心，兩者完全相等。':
          '真值減近似值約為 '+formatGap(gap)+'，紅線'+(gap>0?'低估':'高估')+'了函數值。')];
      }
    });
  }
}

/* The original plate stays in the DOM until the reader starts an experiment.
   Both the twelve charts and the supplementary views use this one clock. */
{
  let stopCurrent = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCurrent?.(); });
  window.addEventListener('pagehide', () => stopCurrent?.());
  reduce.addEventListener('change', () => { if (reduce.matches) stopCurrent?.(); });
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    return e;
  };

  function install(figure, id, scene) {
    const diagram = figure.querySelector('.diagram');
    const caption = figure.querySelector('figcaption');
    const original = diagram.firstElementChild;
    const legend = Array.from(caption.childNodes);
    const title = scene ? scene.title : charts[figure.dataset.chart].title;
    const rack = make('div', 'motion-controls');
    rack.setAttribute('role', 'group');
    rack.setAttribute('aria-label', title);
    const play = make('button', 'motion-play', '播放');
    play.dataset.motionPlay = '';
    const reset = make('button', 'motion-reset', scene ? '看原圖' : '還原');
    const readout = scene ? make('p', 'motion-readout readout') : figure.querySelector('.readout');
    const range = scene ? make('input') : figure.querySelector('input[type="range"]');
    const output = make('output');
    let stops;
    if (scene) {
      range.type = 'range';
      for (const key of ['min','max','step']) range[key] = scene[key];
      range.defaultValue = scene.initial;
      range.id = 'range-motion-' + id;
      const label = make('label', 'motion-label', scene.label);
      label.htmlFor = range.id;
      output.setAttribute('for', range.id);
      rack.append(label, play, range);
      if (scene.stops) {
        stops = make('select');
        stops.setAttribute('aria-label','選擇原分圖的位置');
        stops.add(new Option('兩個位置之間',''));
        stops.options[0].disabled = true;
        scene.stops.forEach((s,i) => stops.add(new Option(s,i)));
        rack.append(stops);
        stops.addEventListener('change', () => {
          if (!stops.value) return;
          range.value = Number(stops.value) * Number(range.max) / (scene.stops.length-1);
          range.dispatchEvent(new Event('input'));
        });
      } else rack.append(output);
      rack.append(reset);
      readout.hidden = true;
      diagram.before(rack);
      diagram.after(readout);
    } else {
      rack.append(play, reset);
      figure.querySelector('.controls').append(rack);
    }
    figure.dataset.motion = id;
    const low = Number(range.min), high = Number(range.max), step = Number(range.step);
    const span = Math.round((high-low)/step);
    const reverse = scene?.reverse || ['limit-hole-jump','annulus-increment','circle-rectangles'].includes(id);
    const duration = scene?.duration || Math.min(15000, Math.max(7200, span*120));
    const coord = k => low + step * (reverse ? span-k : k);
    let active = false, frame, changed = false, previous;
    function pause() {
      if (stopCurrent === pause) stopCurrent = null;
      active = false;
      cancelAnimationFrame(frame);
      play.textContent = '播放';
      play.setAttribute('aria-label', '播放動畫');
      figure.removeAttribute('data-playing');
    }
    function render() {
      if (!scene) {
        range.dispatchEvent(new Event('input'));
        return;
      }
      const v = Number(range.value);
      const [picture, message, index, metric] = scene.draw(v);
      if (typeof picture === 'string') {
        diagram.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 312" role="img"><g stroke-linecap="round" stroke-linejoin="round">'+picture+'</g></svg>';
        diagram.firstElementChild.setAttribute('aria-label', title + '。' + message);
      } else if (picture !== diagram.firstElementChild) diagram.replaceChildren(picture);
      if (!changed) {
        caption.replaceChildren(legend.find(e => e.classList?.contains('figno')), ' ' + title);
        diagram.classList.remove('static-diagram');
      }
      if (stops) stops.value = index == null ? '' : String(index);
      output.value = fmt(v, 5);
      range.setAttribute('aria-valuetext', metric || scene.label + ' ' + output.value);
      readout.textContent = message;
      readout.hidden = false;
    }
    function begin() {
      stopCurrent?.();
      stopCurrent = pause;
      active = true;
      play.textContent = '暫停';
      play.setAttribute('aria-label','暫停動畫');
      figure.dataset.playing = '';
      const at = (Number(range.value)-coord(0))/(reverse ? -step : step);
      const start = changed && at < span-0.5 ? Math.round(at) : 0;
      const startTime = performance.now();
      previous = -1;
      function tick(now) {
        if (!active) return;
        const k = Math.min(span, start + Math.round((now-startTime)*span/duration));
        if (k !== previous) {
          previous = k;
          range.value = coord(k).toFixed(9);
          render();
          changed = true;
        }
        if (k < span) frame = requestAnimationFrame(tick);
        else pause();
      }
      tick(startTime);
    }
    function restore() {
      pause();
      range.value = range.defaultValue;
      if (scene) {
        diagram.replaceChildren(original);
        diagram.classList.add('static-diagram');
        caption.replaceChildren(...legend);
        range.removeAttribute('aria-valuetext');
        output.value = fmt(Number(range.value),5);
        if (stops) stops.value = '0';
        readout.hidden = true;
        readout.textContent = '';
      } else range.dispatchEvent(new Event('input'));
      changed = false;
    }
    play.addEventListener('click', () => active ? pause() : begin());
    reset.addEventListener('click', restore);
    range.addEventListener('input', () => {
      if (!scene && active) return;
      pause();
      if (scene) render();
      changed = true;
    });
    range.addEventListener('pointerdown', pause);
    range.addEventListener('click', () => { if (scene && !changed) { render(); changed = true; } });
    range.addEventListener('keydown', pause);
    figure.addEventListener('click', e => { if (e.target.closest('.enlarge')) pause(); }, true);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (active && !entries.at(-1).isIntersecting) pause();
      });
      observer.observe(figure);
    }
    if (scene) output.value = fmt(scene.initial, 5);
    pause();
  }

  for (const figure of document.querySelectorAll('.web-unit figure')) {
    const name = figure.dataset.plate;
    const scene = scenes.get(name);
    if (scene) install(figure, scene.id || name, scene);
    else if (figure.dataset.chart) install(figure, 'chart-' + figure.dataset.chart, null);
  }
}

  }
  const viewer=document.createElement('dialog');
  viewer.className='figure-viewer';
  viewer.setAttribute('aria-label','圖形放大檢視');
  viewer.innerHTML='<div class="viewer-tools"><button type="button" data-scale="1">適合視窗</button><button type="button" data-scale="2">放大兩倍</button><button type="button" class="close-viewer">關閉</button></div><div class="viewer-scroll"><div class="viewer-image"></div></div><p class="viewer-caption"></p>';
  document.body.append(viewer);
  const target=viewer.querySelector('.viewer-image');
  for(const button of viewer.querySelectorAll('[data-scale]'))
    button.addEventListener('click',()=>target.style.width=(100*Number(button.dataset.scale))+'%');
  viewer.querySelector('.close-viewer').addEventListener('click',()=>viewer.close());
  for(const fig of document.querySelectorAll('.chapter figure')){
    const button=document.createElement('button');
    button.className='enlarge';button.type='button';button.textContent='放大圖形';
    button.setAttribute('aria-label','放大'+fig.querySelector('.figno').textContent);
    button.addEventListener('click',()=>{
      const source=fig.querySelector('.diagram svg, img');
      target.style.width='100%';
      const copy=source.cloneNode(true);
      // SVG fragment links should refer to the copy while it is open.
      if(copy.tagName.toLowerCase()==='svg'){
        for(const e of copy.querySelectorAll('[id]'))e.id+='-viewer';
        for(const e of copy.querySelectorAll('[clip-path]'))e.setAttribute('clip-path',e.getAttribute('clip-path').replace(')','-viewer)'));
      }
      target.replaceChildren(copy);
      viewer.querySelector('.viewer-caption').textContent=fig.querySelector('figcaption').textContent+' '+(fig.querySelector('.readout')?.textContent||'');
      viewer.showModal();
      viewer.querySelector('.close-viewer').focus();
    });
    fig.append(button);
  }
})();

// Keep long calculations scrollable on narrow screens; print uses the full page.
(() => {
  const main=document.querySelector('main');
  if(!main)return;
  function revealExample(){
    const example=document.getElementById(location.hash.slice(1));
    if(example?.matches('details.python-example')){
      example.open=true;
      example.scrollIntoView({block:'start'});
    }
  }
  revealExample();
  window.addEventListener('hashchange',revealExample);
  let previous=0;
  function fit(force=false){
    const width=main.clientWidth;
    if(width===previous&&!force)return;
    previous=width;
    for(const el of main.querySelectorAll('.wide-inline'))el.replaceWith(...el.childNodes);
    for(const math of main.querySelectorAll('.web-unit math[display="inline"]')){
      if(math.closest('nav'))continue;
      const line=math.closest('li,td,p,figcaption,h3,h4');
      if(!line||line.closest('table'))continue;
      if(math.getBoundingClientRect().width>line.clientWidth-4){
        const wrap=document.createElement('span');
        wrap.className='wide-inline';math.before(wrap);wrap.append(math);
      }
    }
  }
  function positionContents(){
    const rail=document.querySelector('.rail');
    if(!rail?.clientWidth)return;
    let key=location.hash.slice(1);
    try{key=decodeURIComponent(key)}catch{/* Keep an incomplete URL fragment literal. */}
    const current=rail.querySelector('[aria-current="page"]');
    if(!current)return;
    const target=[...rail.querySelectorAll('details[open] .toc-topics li>a')].find(a=>a.getAttribute('href')==='#'+key);
    rail.querySelector('[aria-current="location"]')?.removeAttribute('aria-current');
    if(target){
      target.setAttribute('aria-current','location');
      const group=target.closest('details');
      if(group?.closest('.toc-topics'))group.open=true;
    }
    const top=(target||current).getBoundingClientRect().top-rail.getBoundingClientRect().top;
    rail.scrollTop+=top-Math.min(rail.clientHeight*.24,150);
  }
  document.fonts.ready.then(()=>{fit(true);positionContents()});
  window.addEventListener('hashchange',positionContents);
  new ResizeObserver(()=>fit()).observe(main);
})();
