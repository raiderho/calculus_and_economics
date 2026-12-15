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
    axes += label([l,t-12],ylabel,'start',gray,18) + label([l+w,t+h+53],xlabel,'end',gray,18);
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
      title:'最適供餐量與開店決策',caption:'藍線表示自行營業比出租多賺多少。虛線標出兩種收入相等的水平。改變租場收入時，最高點只會上下移動。它的橫座標告訴你做多少，縱座標告訴你要不要做。',control:'替代用途的淨額 F（萬元）',min:0,max:18,step:.25,value:10,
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
      title:'沿直線趨近原點都得到零，沿拋物線呢？',control:'路徑參數 m',min:-2,max:2,step:0.05,value:1,
      caption(m) {
        if (m===0) return '兩條路都化成 y = 0，藍色實線與紅色虛線重合。只要還沒到原點，函數值都是零，空圈標出的共同極限也是零。';
        return '橫軸是趨向零的 x。沿直線 y = mx，藍色實線趨近零。沿拋物線 y = mx²，紅色虛線始終停在同一個高度。空圈標出兩條路各自的極限。';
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
  let previous=0;
  function fit(force=false){
    const width=main.clientWidth;
    if(width===previous&&!force)return;
    previous=width;
    for(const el of main.querySelectorAll('.wide-inline'))el.replaceWith(...el.childNodes);
    for(const math of main.querySelectorAll('.web-unit math[display="inline"]')){
      const line=math.closest('li,td,p,figcaption,h3,h4');
      if(!line||line.closest('table'))continue;
      if(math.getBoundingClientRect().width>line.clientWidth-4){
        const wrap=document.createElement('span');
        wrap.className='wide-inline';math.before(wrap);wrap.append(math);
      }
    }
  }
  document.fonts.ready.then(()=>fit(true));
  new ResizeObserver(()=>fit()).observe(main);
})();

/* Two progressive enhancements for the chapter reader. The print plates stay in the manuscript. */
(() => {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const colour = {ink: '#263532', blue: '#245c95', red: '#a63735', grey: '#526561', grid: '#d8e1dc'};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    for (const [x,name,offset] of [[domain[0],'N',-12],[r,'R',-23],[k,'K',-13],[l,'L',21],[domain[1],'M',-11]]) {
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
      set(tag, {x: px(x)+10, y: py(y)+(Math.abs(x-k)<1.2 || Math.abs(x-r)<1.2 ? 13 : -10)});
      scene.metric.textContent = 'x ≈ ' + fmt(x, 4) + '    Tangent slope' + (atR || atK ? ' = 0' : ' ≈ ' + fmt(slope, 4));
      const direction = atR ? '谷底 R，切線水平' : atK ? '山頂 K，切線水平' : slope > 0 ? '往右走，曲線正在上升' : '往右走，曲線正在下降';
      return 'P 的高度約為 ' + fmt(y, 4) + '。' + direction + '。';
    }
    return {...scene, draw, duration: 15200, values: [-8.61,-8.14,r,-6.35,k,-3.04],
      stops: ['(a) 下坡', '(b) 接近谷底', '(c) 谷底 R', '(d) 上坡', '(e) 山頂 K', '(f) 下坡'],
      caption: '讓 P 沿曲線往右走。紅色切線隨 P 改變方向，在谷底 R 與山頂 K 都恰好水平。'};
  }

  function element(name, attrs, words) {
    const node = set(document.createElement(name), attrs);
    if (words) node.textContent = words;
    return node;
  }

  function mount(figure, id, scene) {
    const diagram = figure.querySelector('.diagram');
    const caption = figure.querySelector('figcaption');
    const number = caption && caption.querySelector('.figno');
    if (!diagram || !number) return;
    const controls = element('div', {class: 'motion-controls controls', role: 'group', 'aria-label': '動圖控制'});
    const play = element('button', {type: 'button', 'data-motion-play': ''}, '播放');
    const restart = element('button', {type: 'button', 'data-motion-restart': ''}, '重播');
    const seek = element('input', {type: 'range', min: '0', max: '1000', step: '1', value: '0',
      'data-motion-seek': '', 'aria-label': '拖曳觀察曲線'});
    const positions = element('select', {'data-motion-stops': '', 'aria-label': '選擇原分圖的位置'});
    positions.append(element('option', {value: '', disabled: 'disabled'}, '兩個位置之間'));
    scene.stops.forEach((s, i) => positions.append(element('option', {value: String(i)}, s)));
    const readout = element('p', {class: 'motion-readout readout'});
    controls.append(play, restart, seek, positions);

    let progress = 0, frame = 0, startedAt = 0, active = false, inView = false, autoUsed = false;
    const legs = scene.values.length - 1;
    function update() {
      const raw = progress * legs;
      const segment = Math.min(legs - 1, Math.floor(raw));
      const t = raw - segment;
      // Pause at the original positions long enough to read each tangent.
      const u = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
      const start = scene.values[segment], end = scene.values[segment+1];
      const x = u === 0 ? start : u === 1 ? end : start + (end-start)*u;
      const message = scene.draw(x);
      if (readout.textContent !== message) {
        readout.textContent = message;
        scene.description.textContent = scene.metric.textContent + '。' + message;
      }
      seek.value = String(Math.round(progress * 1000));
      seek.setAttribute('aria-valuetext', scene.metric.textContent);
      positions.value = u === 0 ? String(segment) : u === 1 ? String(segment + 1) : '';
    }
    function pause() {
      active = false;
      cancelAnimationFrame(frame);
      play.textContent = '播放';
      play.setAttribute('aria-label', '播放動畫');
    }
    function tick(now) {
      if (!active) return;
      progress = Math.min(1, (now-startedAt)/scene.duration);
      update();
      if (progress === 1) pause();
      else frame = requestAnimationFrame(tick);
    }
    function begin(fromStart) {
      if (document.hidden || !inView) return;
      if (fromStart || progress === 1) progress = 0;
      autoUsed = true;
      if (active) cancelAnimationFrame(frame);
      active = true;
      startedAt = performance.now() - progress*scene.duration;
      play.textContent = '暫停';
      play.setAttribute('aria-label', '暫停動畫');
      update();
      frame = requestAnimationFrame(tick);
    }
    function manualSeek(value) {
      autoUsed = true;
      pause();
      progress = value;
      update();
    }
    play.addEventListener('click', () => { if (active) pause(); else begin(false); });
    restart.addEventListener('click', () => begin(true));
    seek.addEventListener('input', () => manualSeek(Number(seek.value)/1000));
    positions.addEventListener('change', () => { if (positions.value !== '') manualSeek(Number(positions.value)/legs); });
    figure.addEventListener('click', event => { if (event.target.closest('.enlarge')) pause(); }, true);

    function watchVisible(visible) {
      inView = visible;
      if (!inView || document.hidden) pause();
      else if (!autoUsed && !reduced.matches) begin(false);
    }
    document.addEventListener('visibilitychange', () => watchVisible(inView));
    window.addEventListener('pagehide', pause);
    reduced.addEventListener('change', () => { if (reduced.matches) pause(); });
    update();
    pause();
    // Keep the server-rendered plate intact unless the illustration and its controls are ready.
    diagram.replaceChildren(scene.svg);
    diagram.after(controls, readout);
    caption.replaceChildren(number, ' ' + scene.caption);
    figure.dataset.motion = id;
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) watchVisible(entry.isIntersecting && entry.intersectionRatio >= 0.16);
      }, {threshold: [0,0.16]});
      observer.observe(diagram);
    } else {
      const check = () => {
        const box = diagram.getBoundingClientRect();
        const visible = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
        watchVisible(visible >= 0.16 * box.height && box.width > 0 && box.height > 0);
      };
      window.addEventListener('scroll', check, {passive: true});
      window.addEventListener('resize', check);
      check();
    }
  }

  for (const [selector, id, make] of [
    ['#oldfig-1-1secant_lines', 'secant', secantScene],
    ['#oldfig-1-2tagent_lines', 'tangent', tangentScene]
  ]) {
    const figure = document.querySelector('.web-unit ' + selector);
    if (figure && !figure.dataset.motion) mount(figure, id, make());
  }
})();
