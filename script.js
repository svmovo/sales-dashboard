(function(){
  var DATA={
    week:{sub:'آخر 7 أيام',labels:['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],
      values:[42000,38500,51000,47500,63000,58200,71800],
      kpi:{sales:'372,000',orders:'1,284',aov:'290',ret:'2.4%'},
      channels:[['إنستجرام',68],['واتساب',54],['الموقع',38],['فرع',22]]},
    month:{sub:'آخر 4 أسابيع',labels:['أسبوع 1','أسبوع 2','أسبوع 3','أسبوع 4'],
      values:[142000,168000,151000,196000],
      kpi:{sales:'657,000',orders:'2,310',aov:'284',ret:'2.9%'},
      channels:[['إنستجرام',72],['واتساب',61],['الموقع',44],['فرع',30]]},
    year:{sub:'آخر 12 شهر',labels:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],
      values:[320000,298000,355000,402000,388000,436000,470000,455000,512000,548000,596000,634000],
      kpi:{sales:'5.41M',orders:'18,940',aov:'286',ret:'3.1%'},
      channels:[['إنستجرام',70],['واتساب',58],['الموقع',49],['فرع',35]]}
  };

  var ORDERS=[
    ['#4821','منة الله س.','إنستجرام',1240,'ok','تم التسليم'],
    ['#4820','أحمد ك.','واتساب',860,'wait','قيد التنفيذ'],
    ['#4819','سارة ع.','الموقع',2150,'ok','تم التسليم'],
    ['#4818','محمود ر.','إنستجرام',540,'back','مرتجع'],
    ['#4817','نورهان م.','واتساب',1780,'ok','تم التسليم'],
    ['#4816','يوسف ط.','الموقع',930,'wait','قيد التنفيذ']
  ];

  var fmt=function(n){ return n.toLocaleString('en-US'); };

  function drawLine(values){
    var w=600,h=240,pad=14;
    var max=Math.max.apply(null,values)*1.15, min=0;
    var stepX=(w-pad*2)/(values.length-1);
    var pts=values.map(function(v,i){
      var x=pad+i*stepX;
      var y=h-pad-((v-min)/(max-min))*(h-pad*2);
      return [x,y];
    });
    var d=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}).join(' ');
    var area=d+' L'+pts[pts.length-1][0].toFixed(1)+' '+(h-pad)+' L'+pts[0][0].toFixed(1)+' '+(h-pad)+' Z';
    document.getElementById('linePath').setAttribute('d',d);
    document.getElementById('areaPath').setAttribute('d',area);

    var dots=document.getElementById('dots');
    dots.innerHTML='';
    pts.forEach(function(p,i){
      var c=document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('cx',p[0]); c.setAttribute('cy',p[1]); c.setAttribute('r','4');
      var t=document.createElementNS('http://www.w3.org/2000/svg','title');
      t.textContent=DATA[current].labels[i]+': '+fmt(values[i])+' ج';
      c.appendChild(t);
      dots.appendChild(c);
    });

    var grid=document.getElementById('gridLines');
    grid.innerHTML='';
    for(var i=0;i<=4;i++){
      var y=pad+i*((h-pad*2)/4);
      var l=document.createElementNS('http://www.w3.org/2000/svg','line');
      l.setAttribute('x1',0);l.setAttribute('x2',w);l.setAttribute('y1',y);l.setAttribute('y2',y);
      grid.appendChild(l);
    }
  }

  function drawBars(channels){
    var box=document.getElementById('bars');
    box.innerHTML='';
    var max=Math.max.apply(null,channels.map(function(c){return c[1];}));
    channels.forEach(function(c){
      var row=document.createElement('div');
      row.className='bar-row';
      row.innerHTML='<span>'+c[0]+'</span><div class="bar-track"><div class="bar-fill" style="width:0"></div></div><b>'+c[1]+'%</b>';
      box.appendChild(row);
      var fill=row.querySelector('.bar-fill');
      requestAnimationFrame(function(){ setTimeout(function(){ fill.style.width=(c[1]/max*100)+'%'; },40); });
    });
  }

  function drawTable(){
    var tb=document.querySelector('#ordersTable tbody');
    tb.innerHTML='';
    ORDERS.forEach(function(o){
      var tr=document.createElement('tr');
      tr.innerHTML='<td>'+o[0]+'</td><td>'+o[1]+'</td><td>'+o[2]+'</td><td>'+fmt(o[3])+' ج</td>'+
        '<td><span class="tag '+o[4]+'">'+o[5]+'</span></td>';
      tb.appendChild(tr);
    });
  }

  var current='week';
  function render(key){
    current=key;
    var d=DATA[key];
    document.getElementById('chart-sub').textContent=d.sub;
    document.getElementById('kpi-sales').textContent=d.kpi.sales+' ج';
    document.getElementById('kpi-orders').textContent=d.kpi.orders;
    document.getElementById('kpi-aov').textContent=d.kpi.aov+' ج';
    document.getElementById('kpi-return').textContent=d.kpi.ret;
    var labels=document.getElementById('xlabels');
    labels.innerHTML='';
    d.labels.forEach(function(l){
      var s=document.createElement('span');
      s.textContent=l;
      labels.appendChild(s);
    });
    drawLine(d.values);
    drawBars(d.channels);
  }

  document.querySelectorAll('.seg button').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.seg button').forEach(function(x){x.classList.remove('on');});
      b.classList.add('on');
      render(b.getAttribute('data-period'));
    });
  });

  var asc=false;
  var sortBtn=document.getElementById('sortBtn');
  sortBtn.addEventListener('click',function(){
    asc=!asc;
    ORDERS.sort(function(a,b){ return asc?a[3]-b[3]:b[3]-a[3]; });
    sortBtn.textContent = asc?'الأقل أولاً':'الأكبر أولاً';
    drawTable();
  });

  render('week');
  drawTable();
  window.addEventListener('resize',function(){ drawLine(DATA[current].values); });
})();
