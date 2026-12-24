import {rosterExport} from './roster-export.js?v=1c54f2809436';
import {attendanceSignatureDemo} from './attendance-signatures-demo.js?v=c68df6bcccb2';

export function attendanceDemo({company,store,scopePairs,staff,today,role,actor,saved,leaveTypes:configured,persist,ok,deny}) {
  const leaveTypes=()=>{
    const types=configured();
    return [...types,...['事假','病假','年假','調休','輪休日','曠工'].filter(name=>!types.some(t=>t.name===name)).map(name=>({id:'demo-'+name,name,active:true}))];
  };
  const manager=role==='store_manager', reviewer=role==='hr';
  staff=staff.map((p,i)=>({...p,meal_line:['特色檔','公共區域','後廚'][i%3]}));
  const office=q=>reviewer&&q.store.endsWith('-OFFICE')&&q.company===company;
  const month=today.slice(0,7);
  const state=saved.attendanceDemo??={months:{},history:{},reviews:{},receipts:{},crossSplits:{}};
  state.crossSplits??={};
  const wkName=iso=>['週日','週一','週二','週三','週四','週五','週六'][new Date(iso+'T00:00:00Z').getUTCDay()]||'';
  const store2='SYNTHETIC-BE02-STORE-2';
  const allDemoStores=[
    {id:store,label:'示例一店'},
    {id:store2,label:'示例二店'},
    {id:'SYNTHETIC-BE02-STORE-3',label:'示例三店'},
    {id:'SYNTHETIC-BE02-STORE-4',label:'示例四店'},
  ];
  const crossDestinations=allDemoStores.filter(d=>d.id!==store);
  const demoLines=[
    {area_code:'specialty_stall',stall_id:'水吧',label:'特色檔 · 水吧'},
    {area_code:'specialty_stall',stall_id:'燒臘檔',label:'特色檔 · 燒臘檔'},
    {area_code:'back_kitchen',stall_id:'熱炒',label:'後廚 · 熱炒'},
    {area_code:'back_kitchen',stall_id:'砧板',label:'後廚 · 砧板'},
    {area_code:'public_area',stall_id:'樓面與管理',label:'公共區域 · 樓面'},
    {area_code:'public_area',stall_id:'洗碗',label:'公共區域 · 洗碗'},
  ];
  const lineLabel=part=>demoLines.find(l=>l.area_code===part?.area_code&&l.stall_id===part?.stall_id)?.label;
  const destLabel=id=>allDemoStores.find(d=>d.id===id)?.label||id;
  function ensureCrossSplits(period){
    if(state.crossSplits[period])return state.crossSplits[period];
    const baseDay=period===month?today:period+'-19';
    const dNum=Number(baseDay.slice(8));
    const prev1=period+'-'+String(Math.max(1,dNum-1)).padStart(2,'0');
    const prev3=period+'-'+String(Math.max(1,dNum-3)).padStart(2,'0');
    const guestDayId='demo-att-'+period+'-7';
    state.crossSplits[period]=[
      {
        id:'SUPPORT-'+period+'-1',
        request_id:'SUPPORT-'+period+'-1',
        day_id:guestDayId,
        revision:1,
        source_version:'demo-cs-src-1',
        can_confirm:true,
        can_edit:false,
        can_return:true,
        line_options:demoLines,
        employment_id:'DEMO-ATT-GUEST',
        employee_name:'示例支援同事',
        employee_no:'DEMO-ATR',
        meal_line:'特色檔 · 水吧',
        employment_kind:'全職',
        work_date:baseDay,
        weekday:wkName(baseDay),
        raw_punch:'09:00 - 19:00',
        raw_sub:'跨 2 店打卡 · 扣飯 1.0h',
        direction:'in',
        peer_store_id:'SYNTHETIC-BE02-STORE-2',
        peer_store_label:'示例二店',
        editable_total_minutes:540,
        total_minutes:540,
        mine_minutes:300,
        status:'pending_mine',
        status_text:'待本店確認',
        support_line:'特色檔 · 水吧',
        split_mode:'multi_store',
        segments:[
          {store_id:'SYNTHETIC-BE02-STORE-2',store_label:'示例二店',role:'peer',start:'09:00',end:'13:00',minutes:240,state:'confirmed',state_label:'原店已核',meal_line:'特色檔 · 水吧'},
          {store_id:store,store_label:'示例一店',role:'home',start:'14:00',end:'19:00',minutes:300,state:'pending_mine',state_label:'待本店核',meal_line:'特色檔 · 水吧',area_code:'specialty_stall',stall_id:'水吧'},
        ],
      },
      {
        id:'SUPPORT-'+period+'-2',
        request_id:'SUPPORT-'+period+'-2',
        revision:1,
        source_version:'demo-cs-src-2',
        can_confirm:true,
        can_edit:false,
        can_return:true,
        line_options:demoLines,
        employment_id:'DEMO-ATT-GUEST-2',
        employee_name:'示例支援同事 02',
        employee_no:'DEMO-AT2',
        meal_line:'後廚 · 熱炒',
        employment_kind:'全職',
        work_date:baseDay,
        weekday:wkName(baseDay),
        raw_punch:'11:00 - 20:00',
        raw_sub:'本店設備打卡 · 扣飯 1.0h',
        direction:'in',
        peer_store_id:'SYNTHETIC-BE02-STORE-3',
        peer_store_label:'示例三店',
        editable_total_minutes:480,
        total_minutes:480,
        mine_minutes:480,
        status:'pending_mine',
        status_text:'待本店確認',
        support_line:'後廚 · 熱炒',
        split_mode:'single_store',
        segments:[
          {store_id:store,store_label:'示例一店',role:'home',start:'11:00',end:'20:00',minutes:480,state:'pending_mine',state_label:'待本店核',meal_line:'後廚 · 熱炒',area_code:'back_kitchen',stall_id:'熱炒'},
        ],
      },
      {
        id:'SUPPORT-'+period+'-3',
        request_id:'SUPPORT-'+period+'-3',
        revision:1,
        source_version:'demo-cs-src-3',
        can_confirm:false,
        can_edit:true,
        can_return:true,
        line_options:demoLines,
        employment_id:staff[2]?.employment_id||'DEMO-EMP-3',
        employee_name:staff[2]?.display_name||'示例同事 003',
        employee_no:staff[2]?.employee_no||'DEMO003',
        meal_line:'後廚 · 砧板',
        employment_kind:'全職',
        work_date:prev1,
        weekday:wkName(prev1),
        raw_punch:'09:00 - 19:00',
        raw_sub:'跨 2 店打卡 · 扣飯 1.0h',
        direction:'out',
        peer_store_id:'SYNTHETIC-BE02-STORE-3',
        peer_store_label:'示例三店',
        editable_total_minutes:540,
        total_minutes:540,
        mine_minutes:240,
        status:'pending_peer',
        status_text:'待示例三店確認',
        support_line:'後廚 · 熱炒',
        split_mode:'multi_store',
        segments:[
          {store_id:store,store_label:'示例一店',role:'home',start:'09:00',end:'13:00',minutes:240,state:'confirmed',state_label:'本店已核',meal_line:'後廚 · 砧板',area_code:'back_kitchen',stall_id:'砧板'},
          {store_id:'SYNTHETIC-BE02-STORE-3',store_label:'示例三店',role:'peer',start:'14:00',end:'19:00',minutes:300,state:'pending_peer',state_label:'待外店核',meal_line:'後廚 · 熱炒'},
        ],
      },
      {
        id:'SUPPORT-'+period+'-4',
        request_id:'SUPPORT-'+period+'-4',
        revision:1,
        source_version:'demo-cs-src-4',
        can_confirm:false,
        can_edit:false,
        can_return:false,
        line_options:demoLines,
        employment_id:staff[4]?.employment_id||'DEMO-EMP-5',
        employee_name:staff[4]?.display_name||'示例同事 005',
        employee_no:staff[4]?.employee_no||'DEMO005',
        meal_line:'公共區域 · 樓面',
        employment_kind:'兼職',
        work_date:prev3,
        weekday:wkName(prev3),
        raw_punch:'13:00 - 22:00',
        raw_sub:'示例四店設備打卡 · 扣飯 1.0h',
        direction:'out',
        peer_store_id:'SYNTHETIC-BE02-STORE-4',
        peer_store_label:'示例四店',
        editable_total_minutes:480,
        total_minutes:480,
        mine_minutes:0,
        status:'confirmed',
        status_text:'示例四店已核',
        support_line:'公共區域 · 樓面',
        split_mode:'single_store',
        segments:[
          {store_id:'SYNTHETIC-BE02-STORE-4',store_label:'示例四店',role:'peer',start:'13:00',end:'22:00',minutes:480,state:'confirmed',state_label:'外店已核',meal_line:'公共區域 · 樓面'},
        ],
      },
    ];
    return state.crossSplits[period];
  }
  function projectCrossSplitsForStore(period,viewStore){
    return ensureCrossSplits(period).flatMap(raw=>{
      const originId=raw.origin_store_id||(raw.direction==='out'?store:raw.peer_store_id||store);
      const rawSegs=Array.isArray(raw.segments)?raw.segments:[];
      if(originId!==viewStore&&!rawSegs.some(s=>s.store_id===viewStore))return [];
      const isOrigin=originId===viewStore;
      const direction=isOrigin?'out':'in';
      const segments=rawSegs.map(s=>{
        const isMine=s.store_id===viewStore;
        const confirmed=s.state==='confirmed';
        const returned=s.state==='returned'||raw.status==='returned';
        const st=returned?'returned':confirmed?'confirmed':(isMine?'pending_mine':'pending_peer');
        const label=returned?'已退回':confirmed?(isMine?'本店已核':s.store_id===originId?'原店已核':destLabel(s.store_id)+'已核'):(isMine?'待本店核':'待'+destLabel(s.store_id)+'核');
        return {...s,store_label:destLabel(s.store_id),role:isMine?'home':'peer',state:st,state_label:label};
      });
      const mineSegs=segments.filter(s=>s.role==='home');
      const peerSegs=segments.filter(s=>s.role==='peer');
      const mine_minutes=mineSegs.reduce((sum,s)=>sum+(Number(s.minutes)||0),0);
      const total_minutes=segments.reduce((sum,s)=>sum+(Number(s.minutes)||0),0)||raw.total_minutes;
      const peerTarget=isOrigin?peerSegs[0]:(segments.find(s=>s.store_id===originId)||peerSegs[0]);
      const peer_store_id=peerTarget?.store_id||(isOrigin?raw.peer_store_id:originId);
      const peer_store_label=destLabel(peer_store_id);
      const hasPendingMine=mineSegs.some(s=>s.state==='pending_mine');
      const pendingPeer=peerSegs.find(s=>s.state==='pending_peer');
      let status='confirmed',status_text=peerSegs.length?'雙店已核':'本店已核';
      let can_confirm=false,can_edit=isOrigin,can_return=false;
      if(raw.status==='returned'){
        status='returned';
        status_text=raw.status_text||(isOrigin?'已撤回外派':'已退回原店');
        can_edit=false;
      }else if(hasPendingMine){
        status='pending_mine';
        status_text='待本店核';
        can_confirm=true;
        can_edit=true;
        can_return=!isOrigin;
      }else if(pendingPeer){
        status='pending_peer';
        status_text='待'+pendingPeer.store_label+'核';
        can_edit=isOrigin;
        can_return=isOrigin;
      }
      return [{
        ...raw,
        origin_store_id:originId,
        direction,
        peer_store_id,
        peer_store_label,
        mine_minutes,
        total_minutes,
        editable_total_minutes:raw.editable_total_minutes||total_minutes,
        status,
        status_text,
        can_confirm,
        can_edit,
        can_return,
        segments,
      }];
    });
  }
  const receipts=state.receipts[actor]??={};
  const sameScope=q=>q.company===company&&q.store===store;
  const completedPair=reviewer?scopePairs.find(pair=>pair.company===company&&pair.store!==store&&!office(pair)):undefined;
  const inScope=q=>scopePairs.some(pair=>pair.company===q.company&&pair.store===q.store);
  const member=id=>staff.find(p=>p.employment_id===id);
  const stamp=()=>new Date().toISOString();
  const signatures=attendanceSignatureDemo({scopePairs,saved,actor,role,persist,ok,deny,readWorkspace:q=>read('attendance.workspace',q)});
  function monthEnd(period){
    const date=new Date(period+'-01T00:00:00Z');
    date.setUTCMonth(date.getUTCMonth()+1,0);
    return date.toISOString().slice(0,10);
  }
  function days(period){
    if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(period)||period>month)return [];
    if(!state.months[period]){
      const date=period===month?today:period+'-20';
      const past=period<month;
      state.months[period]=staff.map((p,i)=>{
        const approvedOt=!past&&i===4, isOt=approvedOt||!past&&i===5, isLeave=!past&&i===6, isCross=!past&&i===7;
        const planOn=isCross?'14:00:00':isOt?'11:00:00':'09:00:00';
        const planOff=isCross?'20:00:00':isOt?'21:00:00':'18:00:00';
        const punches=['OnDuty','OffDuty'].map((check_type,j)=>{
          const planned_at=date+'T'+(j?planOff:planOn)+'+08:00';
          const missingPunch=!past&&(i===2||isLeave||((i===0||i===1)&&j));
          const actual=missingPunch?null:!past&&i===3&&!j?date+'T09:05:00+08:00':isOt&&j?date+'T22:30:00+08:00':planned_at;
          return {check_type,planned_at,actual_at:actual};
        });
        if(past)punches.forEach(punch=>{punch.actual_at=punch.planned_at;});
        const missing=!isLeave&&punches.some(item=>!item.actual_at);
        const mins=isLeave?'0':missing?null:isCross?'360':isOt?'630':!past&&i===3?'475':'480';
        const normMins=isLeave?'0':missing?null:isCross?'360':isOt?'540':!past&&i===3?'475':'480';
        const otList=isOt?[{status:approvedOt?'approved':'pending',requested_start:date+'T21:00:00+08:00',requested_end:date+'T22:30:00+08:00',approved_minutes:approvedOt?'90':null,settlement_mode:'comp_off'}]:[];
        const facts={punches,issues:missing?['ATTENDANCE_MISSING_PUNCH']:!past&&i===3?['LATE']:isOt&&!approvedOt?['OVERTIME_PENDING']:[],
          actual_minutes:mins,normal_minutes:normMins,late_minutes:!past&&i===3?'5':'0',unpaid_minutes:isCross||isLeave?'0':'60',overtime:otList,
          ...(isLeave?{selected_leave:{id:'demo-事假',name:'事假'}}:{})};
        const checked=past||i===0||i===4||isLeave, source_version='demo-source-'+i;
        const home=isOt?store:p.store;
        const revState=i===0?'pending':past&&i===1?'not_submitted':checked?'passed':'not_submitted';
        const adoptedFacts=structuredClone(facts);
        if(i===0)Object.assign(adoptedFacts,{punches:punches.map(pt=>({...pt,actual_at:pt.planned_at})),actual_minutes:'480',normal_minutes:'480',issues:[]});
        const changes=i===0?[{at:date+'T18:30:00+08:00',actor:'demo-store_manager',reason:'已核對當日下班紀錄',before:punches,after:adoptedFacts.punches}]:[];
        const events=i===0?[{at:date+'T18:30:00+08:00',actor:'demo-store_manager',reason:'已核對當日下班紀錄',action:'correct'}]:[];
        const rec={day_id:'demo-att-'+period+'-'+i,home_store:home,scope:{company,store,person_id:p.person_id,employment_id:p.employment_id,work_day:date},
          revision:1,source_version,source_complete:true,source_changed:false,source_stale:false,current_source:{source_version,observed_at:date+'T19:00:00+08:00',facts},
          adopted:checked?{source_version,facts:adoptedFacts,confirmation_kind:i===0||past&&i===1?'manual':'automatic_normal',version:'demo-adopt-'+i,confirmed_at:date+'T19:00:00+08:00'}:null,
          review_state:revState,pending:i===0?'hr_review':checked?null:'confirmation_required',
          owner:i===0?'hr':checked?null:'manager',time_changes:changes,review_events:events};
        if(isOt)Object.assign(rec,{review_state:'not_submitted',pending:approvedOt?null:'approval_pending',owner:null});
        if(isOt)rec.dingtalk_day={approvals:[{kind:'overtime',status:approvedOt?'approved':'pending',minutes:'90',settlement_mode:'comp_off'}]};
        return rec;
      });
      if(period===month&&Number(today.slice(8))>1){
        const todayNum=Number(today.slice(8));
        for(let dNum=todayNum-1;dNum>=1;dNum--){
          const earlier=period+'-'+String(dNum).padStart(2,'0');
          const wk=new Date(earlier+'T00:00:00Z').getUTCDay();
          staff.forEach((p,i)=>{
            if(i===7&&dNum!==todayNum-3)return;
            if(i<7&&(wk===(i+1)%7))return;
            const isCrossDay=i===7;
            const isEditedDay=!isCrossDay&&dNum===todayNum-2&&(i===1||i===3);
            const onT=isCrossDay?'14:00:00':'09:00:00', offT=isCrossDay?'20:00:00':isEditedDay?'19:00:00':'18:00:00';
            const rawOffT=isCrossDay?'20:00:00':'18:00:00';
            const mins=isCrossDay?'360':isEditedDay?'540':'480';
            const rawPunches=[
              {check_type:'OnDuty',planned_at:earlier+'T'+onT+'+08:00',actual_at:earlier+'T'+onT+'+08:00'},
              {check_type:'OffDuty',planned_at:earlier+'T'+rawOffT+'+08:00',actual_at:isEditedDay?null:earlier+'T'+rawOffT+'+08:00'},
            ];
            const adoptPunches=[
              {check_type:'OnDuty',planned_at:earlier+'T'+onT+'+08:00',actual_at:earlier+'T'+onT+'+08:00'},
              {check_type:'OffDuty',planned_at:earlier+'T'+rawOffT+'+08:00',actual_at:earlier+'T'+offT+'+08:00'},
            ];
            const rawFacts={punches:rawPunches,issues:isEditedDay?['ATTENDANCE_MISSING_PUNCH']:[],actual_minutes:isEditedDay?null:mins,normal_minutes:isEditedDay?null:mins,late_minutes:'0',unpaid_minutes:isCrossDay?'0':'60',overtime:[]};
            const adoptFacts={punches:adoptPunches,issues:[],actual_minutes:mins,normal_minutes:mins,late_minutes:'0',unpaid_minutes:isCrossDay?'0':'60',overtime:[]};
            const srcVer='demo-src-'+dNum+'-'+i;
            state.months[period].push({
              day_id:'demo-att-'+period+'-'+i+'-d'+String(dNum).padStart(2,'0'),
              home_store:i===5?store:p.store,
              scope:{company,store,person_id:p.person_id,employment_id:p.employment_id,work_day:earlier},
              revision:1,source_version:srcVer,source_complete:true,source_changed:false,source_stale:false,
              current_source:{source_version:srcVer,observed_at:earlier+'T19:30:00+08:00',facts:rawFacts},
              adopted:{source_version:srcVer,version:'demo-prior-'+dNum+'-'+i,confirmed_at:earlier+'T19:35:00+08:00',facts:adoptFacts,confirmation_kind:isEditedDay?'manual':'automatic_normal'},
              review_state:'not_submitted',pending:null,owner:null,
              time_changes:isEditedDay?[{at:earlier+'T19:35:00+08:00',actor:'demo-store_manager',reason:'晚市收舖補錄下班時間',before:rawPunches,after:adoptPunches}]:[],
              review_events:isEditedDay?[{at:earlier+'T19:35:00+08:00',actor:'demo-store_manager',reason:'晚市收舖補錄下班時間',action:'correct'}]:[],
            });
          });
        }
      }
    }
    const rows=state.months[period], example=rows.find(row=>row.scope.employment_id===staff.at(-1)?.employment_id);
    const extra=[];
    if(completedPair&&example){
      extra.push({...example,day_id:example.day_id+'-completed-store',scope:{...example.scope,...completedPair},
        home_store:completedPair.store,adopted:example.adopted??{source_version:example.source_version,version:'demo-completed',confirmed_at:today+'T19:00:00+08:00',facts:structuredClone(example.current_source.facts),confirmation_kind:'automatic_normal'},
        review_state:'passed',pending:null,owner:null,source_changed:false,source_stale:false});
    }
    if(manager&&scopePairs.some(pair=>pair.company===company&&pair.store===store2)){
      const s2Day=period===month?today:period+'-20';
      staff.slice(4,7).forEach((p,idx)=>{
        const s2Id='demo-att-'+period+'-s2-'+idx;
        if(rows.some(r=>r.day_id===s2Id))return;
        const punches=[
          {check_type:'OnDuty',planned_at:s2Day+'T09:00:00+08:00',actual_at:s2Day+'T09:00:00+08:00'},
          {check_type:'OffDuty',planned_at:s2Day+'T18:00:00+08:00',actual_at:s2Day+'T18:00:00+08:00'},
        ];
        const facts={punches,issues:[],actual_minutes:'480',normal_minutes:'480',late_minutes:'0',unpaid_minutes:'60',overtime:[]};
        rows.push({
          day_id:s2Id,home_store:store2,scope:{company,store:store2,person_id:p.person_id,employment_id:p.employment_id,work_day:s2Day},
          revision:1,source_version:'demo-s2-src-'+idx,source_complete:true,source_changed:false,source_stale:false,
          current_source:{source_version:'demo-s2-src-'+idx,observed_at:s2Day+'T18:30:00+08:00',facts},
          adopted:{source_version:'demo-s2-src-'+idx,version:'demo-s2-adopt-'+idx,confirmed_at:s2Day+'T18:35:00+08:00',facts:structuredClone(facts),confirmation_kind:'automatic_normal'},
          review_state:'not_submitted',pending:null,owner:null,time_changes:[],review_events:[],
        });
      });
    }
    return extra.length?[...rows,...extra]:rows;
  }
  const findDay=id=>typeof id==='string'&&days(id.slice(9,16)).find(d=>d.day_id===id);
  function actions(d){
    if(reviewer){
      const list=['pending','resubmitted'].includes(d.review_state)?(d.source_changed?['return']:['pass','return']):[];
      if(d.adopted&&sameScope(d.scope)&&!d.source_changed&&['passed','pending','resubmitted'].includes(d.review_state))list.push('hr_adjust');
      return list;
    }
    if(!manager||d.review_state==='passed'||d.adopted?.confirmation_kind==='automatic_normal'||['pending','resubmitted'].includes(d.review_state))return [];
    const count=d.current_source.facts.punches.filter(p=>p.actual_at).length;
    if(d.adopted&&d.review_state!=='returned')return ['submit_days','correct'];
    const list=count===0?['correct','select_leave']:count===1?['correct']:d.overtime_review?['accept_exception']:['accept_exception','correct'];
    return d.adopted&&d.review_state==='returned'?[...list,'resubmit']:list;
  }
  function view(d){
    const allowed_actions=actions(d),result={...d,facts:d.adopted?.facts??d.current_source.facts,allowed_actions,can_select_leave:allowed_actions.includes('select_leave')};
    result.can_hr_adjust=allowed_actions.includes('hr_adjust');
    const facts=d.current_source.facts, date=d.scope.work_day;
    const onPlan=facts.punches?.[0]?.planned_at?.slice(11,16)||'09:00';
    const interval=(start,end)=>({start:date+'T'+start+':00+08:00',end:date+'T'+end+':00+08:00'});
    const planned_net_intervals=onPlan==='14:00'?[interval('14:00','20:00')]:onPlan==='11:00'?[interval('11:00','15:00'),interval('16:00','21:00')]:[interval('09:00','13:00'),interval('14:00','18:00')];
    result.current_source={...d.current_source,facts:{...facts,planned_net_intervals}};
    if(result.can_select_leave){
      const formal=['年假','法定假日','有薪病假'];
      const order=name=>formal.includes(name)?formal.indexOf(name):formal.length;
      result.leave_types=leaveTypes().filter(x=>x.active).sort((a,b)=>order(a.name)-order(b.name)).map(({id,name})=>({id,name}));
    }
    if(!reviewer)delete result.adjustment_history;
    return result;
  }
  function read(method,q){
    if(!reviewer&&!manager)return;
    if(method.startsWith('attendance.signature_'))return signatures.read(method,q);
    if(method==='attendance.workspace'&&(sameScope(q)||(manager||reviewer)&&inScope(q))){
      if(office(q)){
        const date=q.period===month?today:q.period+'-15';
        return {...q,office:true,office_editable:true,as_of:today,read_version:'office-'+Object.keys(receipts).length,employees:staff.slice(0,3).map((p,i)=>{
          const history=state.office?.[p.employment_id+date]??[];
          return {...p,store:q.store,position:['行政助理','會計','採購'][i],meal_line:null,
            source:{records:[],missing:[],office_days:{[date]:{status:'出勤',minutes:480,version:history.at(-1)?.idempotency_key??null,adjustment_history:history}}}};
        })};
      }
      const records=days(q.period).filter(day=>day.scope.company===q.company&&day.scope.store===q.store).map(view);
      const signed_employees=staff.map(p=>p.employment_id).filter(employment_id=>records.some(d=>d.scope.employment_id===employment_id)&&signatures.status({...q,employment_id})?.document);
      const cross_splits=projectCrossSplitsForStore(q.period,q.store);
      const allSplits=ensureCrossSplits(q.period);
      const cross_pending=cross_splits.filter(r=>r.status==='pending_mine').length;
      const cross_candidates=records.filter(d=>d.adopted&&d.home_store===q.store&&Number(d.adopted.facts?.normal_minutes||d.adopted.facts?.actual_minutes||0)>0&&!allSplits.some(r=>r.day_id===d.day_id&&r.status!=='returned')).slice(0,12).map(d=>({
        day_id:d.day_id,
        revision:d.revision,
        source_version:d.source_version,
        work_date:d.scope.work_day,
        employment_id:d.scope.employment_id,
        employee_name:member(d.scope.employment_id)?.display_name||d.scope.employment_id,
        total_minutes:Number(d.adopted.facts?.normal_minutes||d.adopted.facts?.actual_minutes||480),
        line_options:demoLines,
      }));
      const storeCrossDestinations=allDemoStores.filter(d=>d.id!==q.store);
      return {...q,as_of:today,review_deadline_on:new Date(Date.parse(monthEnd(q.period)+'T00:00:00Z')+86400000).toISOString().slice(0,10),cross_pending,cross_splits,cross_candidates,cross_destinations:storeCrossDestinations,signed_employees,read_version:records.map(d=>d.revision).join('-')+'|cs:'+allSplits.map(r=>r.id+':'+r.revision).join(','),employees:staff.flatMap(p=>{
        const entries=records.filter(d=>d.scope.employment_id===p.employment_id);
        if(!entries.length)return [];
        const can_print_month=entries.some(day=>day.home_store===q.store)||p.store_id===q.store||p.assignment?.home_store_id===q.store;
        const period_submitted=entries.some(d=>['passed','pending','resubmitted','returned'].includes(d.review_state));
        const source_version=entries.map(d=>d.day_id+':'+d.revision).join(',');
        const unsubmitted=entries.filter(d=>d.adopted&&!d.source_changed&&d.review_state==='not_submitted');
        const allReady=entries.every(d=>d.adopted&&!d.source_changed&&d.review_state!=='returned');
        return [{...p,can_print_month,period_submitted,submit_ready:unsubmitted.length>0&&allReady,
          source:{period:{start_on:q.period+'-01',end_on:monthEnd(q.period)},source_version,records:entries,missing:[]}}];
      })};
    }
    if(method==='attendance.review_store_index'&&reviewer){
      const records=days(q.period);
      return {period:q.period,stores:scopePairs.map(pair=>{
        if(office(pair))return {...pair,people:3,pending:0,anomalies:0,blockers:0,state:'completed'};
        const scoped=records.filter(d=>d.scope.company===pair.company&&d.scope.store===pair.store);
        const states=scoped.map(d=>d.review_state);
        const pending=new Set(scoped.filter(d=>['pending','resubmitted'].includes(d.review_state)).map(d=>d.scope.employment_id));
        for(const d of scoped)if(d.review_state==='returned')pending.delete(d.scope.employment_id);
        const anomalies=scoped.filter(d=>['pending','resubmitted','returned','passed'].includes(d.review_state)&&
          (d.source_changed||d.current_source?.facts.issues.length)).length;
        const unresolved=new Set(scoped.filter(d=>d.review_state!=='passed'||!d.adopted||d.source_stale||d.source_changed).map(d=>d.scope.employment_id));
        const state=states.some(value=>['pending','resubmitted','returned'].includes(value))?'submitted':
          states.length&&!unresolved.size?'completed':'open';
        return {...pair,state,people:new Set(scoped.map(d=>d.scope.employment_id)).size,
          pending:pending.size,anomalies,blockers:scoped.filter(d=>!d.adopted).length,unreviewed:unresolved.size,signature:signatures.status({...pair,period:q.period})};
      })};
    }
    if(method==='attendance.query'){const d=findDay(q.day_id);return d&&inScope(d.scope)&&view(d)}
    if(method==='attendance.lookup')return receipts[q.idempotency_key]?{state:'committed',receipt:receipts[q.idempotency_key]}:{state:'unknown'};
    if(method==='leave_ledger.query'&&reviewer&&q.store===store&&member(q.employment_id))return ledger(q.employment_id);
  }
  function ledger(id){
    const initial=id===staff[0].employment_id?[['annual_leave','day','4'],['comp_off','minute','150']].map(([leave_type,unit,after])=>({
      entry_id:'demo-opening-'+leave_type,employment:id,company,store,leave_type,unit,operation:'opening',before:'0',after,delta:after,revision:1,
      effective_on:month+'-01',actor:'demo-hr',at:month+'-01T09:00:00+08:00',reason:'示例期初餘額',reference:null,overdrawn:false})): [];
    const history=[...(state.history[id]||[]),...initial];
    return {history,balances:history.filter((r,i)=>history.findIndex(x=>x.leave_type===r.leave_type)===i)};
  }
  function settlement(period){
    const reviews=state.reviews[period]||{};
    const records=days(period);
    const employees=new Set(records.map(day=>day.scope.employment_id));
    const incomplete=new Set(records.filter(day=>!day.adopted).map(day=>day.scope.employment_id));
    const rows=[...employees].map(id=>{
      const p=member(id),missing=incomplete.has(id)?['ATTENDANCE_REVIEW_REQUIRED']:[];
      const balance=ledger(p.employment_id).balances.find(row=>row.leave_type==='comp_off');
      const hours=balance?Number(balance.after)/(balance.unit==='minute'?60:1):0;
      return {employee_ref:p.employment_id,name:p.display_name,employee_no:p.employee_no,employment_type:p.employment_type==='Full-time'?'全職':'兼職',
        available_hours:String(hours),mandatory_hours:'0',missing,status:missing.length?'missing':reviews[p.employment_id]?.decision||'pending'};
    });
    const version=JSON.stringify(rows.map(r=>[r.employee_ref,r.status,r.available_hours]));
    return {company,store,period,version,requires_manager:false,choices:[],allocations:[],review_rows:rows,review_version:version};
  }
  function event(a,reason,standard,key){
    if(!(a?.quantity>0)||!reason?.trim()||!['increase','decrease'].includes(a.direction)||!['hour','day'].includes(a.unit)||!['day','month'].includes(a.scope)||!['ordinary','overtime','unpaid'].includes(a.category))return;
    return {...a,reason,actor,at:stamp(),idempotency_key:key,signed_hours:String(a.quantity*(a.direction==='increase'?1:-1)*(a.unit==='day'?standard:1))};
  }
  function review(d,action,choice,reason){
    if(!actions(d).includes(action)||!reason?.trim()||choice.expected_revision!==d.revision||(choice.adoption_version??null)!==(d.adopted?.version??null))return;
    const next=structuredClone(d),raw=d.current_source.facts,before=d.adopted?.facts??raw;
    const facts=structuredClone(before),at=stamp();
    if(action==='hr_adjust'){
      const delta=event(choice.adjustment,reason,9,choice.idempotency_key);
      if(!delta)return;
      (next.adjustment_history??=[]).push(delta);
      next.revision++;
      return next;
    }
    if(action==='select_leave'){
      const selected=leaveTypes().find(item=>item.active&&item.id===choice.leave_id);
      if(!selected)return;
      Object.assign(facts,{selected_leave:{id:selected.id,name:selected.name},normal_minutes:'0',actual_minutes:'0',issues:[]});
      next.time_changes.push({at,actor,reason,before:[],after:[],before_leave:before.selected_leave?.name,after_leave:selected.name});
    }else if(action==='correct'){
      const normIso=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)?v+':00+08:00':v;
      const start=normIso(choice.start),end=normIso(choice.end);
      if(!start||!end||!Number.isFinite(Date.parse(start))||Date.parse(end)<=Date.parse(start))return;
      const values=[start,end];
      let net=choice.net_minutes!=null&&choice.net_minutes!==''?Number(choice.net_minutes):NaN;
      if(!Number.isFinite(net)){
        const intervals=view(d).current_source.facts.planned_net_intervals;
        const elapsed=intervals?intervals.reduce((total,x)=>total+Math.max(0,Math.min(Date.parse(end),Date.parse(x.end))-Math.max(Date.parse(start),Date.parse(x.start))),0)/60000:0;
        const span=Math.round((Date.parse(end)-Date.parse(start))/60000);
        net=elapsed>0?elapsed:Math.max(0,span>=360?span-60:span);
      }
      if(!Number.isFinite(net)||net<0)return;
      Object.assign(facts,{punches:raw.punches.map((p,i)=>({...p,actual_at:values[i]})),selected_leave:undefined,normal_minutes:String(net),actual_minutes:String(net),issues:[]});
      next.time_changes.push({at,actor,reason,before:before.punches,after:facts.punches});
      delete next.overtime_review;
    }else if(action==='accept_exception'&&d.overtime_review){
      const otChoice=choice.overtime_choice==='comp_off'?'comp_off':choice.overtime_choice==='regular'?'regular':'include';
      const totalMins=otChoice==='regular'?d.overtime_review.regular_minutes:d.overtime_review.total_minutes;
      Object.assign(facts,{
        manager_overtime_choice:otChoice,
        normal_minutes:d.overtime_review.regular_minutes,
        actual_minutes:totalMins,
        issues:[],
        overtime:(facts.overtime||[]).map(o=>({...o,status:otChoice==='regular'?'rejected':'approved',approved_minutes:otChoice==='regular'?'0':d.overtime_review.overtime_minutes})),
      });
      next.time_changes.push({at,actor,reason,overtime_choice:otChoice,before_minutes:d.overtime_review.total_minutes,after_minutes:totalMins,before:before.punches,after:facts.punches});
      delete next.overtime_review;
    }
    if(['accept_exception','correct','select_leave'].includes(action)){
      next.adopted={source_version:d.source_version,version:crypto.randomUUID(),confirmed_at:at,facts,confirmation_kind:'manual'};
      next.pending=null;
    }else{
      next.review_state={pass:'passed',return:'returned',submit_days:'pending',resubmit:'resubmitted'}[action];
      next.pending=action==='pass'?null:action==='return'?'returned':'hr_review';
      next.owner=action==='pass'?null:action==='return'?'manager':'hr';
    }
    next.revision++;next.review_events.push({at,actor,reason,action});
    return next;
  }
  const previews=new Map();
  async function write(method,b){
    if(method==='attendance.signature_upload')return signatures.upload(b);
    if(method==='attendance.cross_split_command'){
      if(!manager||!inScope(b))return deny();
      const activeStore=b.store||store;
      const activeLabel=destLabel(activeStore);
      const cKey=b.idempotency_key;
      if(cKey&&receipts[cKey])return ok(receipts[cKey]);
      const commitCross=res=>{if(cKey)receipts[cKey]=res;persist();return ok(res);};
      const targetPeriod=/^SUPPORT-(20\d{2}-\d{2})-/.exec(b.request_id||'')?.[1]
        ||/^demo-att-(20\d{2}-\d{2})-/.exec(b.day_id||'')?.[1]
        ||b.period||month;
      const list=ensureCrossSplits(targetPeriod);
      const findItem=()=>list.find(r=>r.request_id===(b.request_id||b.id)||r.id===(b.request_id||b.recordId||b.id));
      if(b.op==='confirm'){
        const item=findItem();
        if(!item)return deny();
        if(typeof b.revision==='number'&&item.revision&&b.revision!==item.revision)return deny('REVISION_CONFLICT');
        if(Array.isArray(b.segments)&&b.segments.length){
          const peers=item.segments.filter(s=>s.store_id!==activeStore);
          const homes=b.segments.map(seg=>({
            store_id:activeStore,
            store_label:activeLabel,
            role:'home',
            start:seg.start,
            end:seg.end,
            minutes:Number(seg.minutes)||item.mine_minutes,
            state:'confirmed',
            state_label:'本店已核',
            area_code:seg.area_code||null,
            stall_id:seg.stall_id||null,
            meal_line:lineLabel(seg)||item.support_line||item.meal_line,
          }));
          item.segments=[...peers,...homes];
          item.mine_minutes=homes.reduce((sum,s)=>sum+s.minutes,0);
          item.support_line=homes[0]?.meal_line||item.support_line;
        }else{
          item.mine_minutes=Number(b.mine_minutes)||item.mine_minutes;
          item.support_line=b.support_line||item.support_line;
          item.segments=item.segments.map(s=>s.store_id===activeStore?{...s,minutes:item.mine_minutes,start:b.start||s.start,end:b.end||s.end,state:'confirmed',state_label:'本店已核',meal_line:item.support_line}:s);
        }
        item.total_minutes=item.segments.reduce((sum,s)=>sum+s.minutes,0);
        const stillPending=item.segments.some(s=>s.state!=='confirmed');
        item.status=stillPending?'pending_peer':'confirmed';
        item.status_text=stillPending?'待外店核':'雙店已核';
        item.revision=(item.revision||1)+1;
        return commitCross({request_id:item.request_id,revision:item.revision,status:item.status,item});
      }
      if(b.op==='return'||b.op==='cancel'){
        const item=findItem();
        if(!item)return deny();
        if(typeof b.revision==='number'&&item.revision&&b.revision!==item.revision)return deny('REVISION_CONFLICT');
        item.status='returned';
        item.status_text=b.op==='cancel'||item.origin_store_id===activeStore?'已撤回外派':'已退回原店';
        if(b.reason)item.return_reason=String(b.reason).trim();
        if(item.origin_store_id!==activeStore){
          item.segments=item.segments.map(s=>s.store_id===activeStore?{...s,state:'returned',state_label:'已退回'}:s);
        }
        item.can_confirm=false;
        item.can_edit=false;
        item.can_return=false;
        item.revision=(item.revision||1)+1;
        return commitCross({request_id:item.request_id,revision:item.revision,status:item.status,item});
      }
      if(b.op==='save_split'){
        const item=findItem();
        if(!item)return deny();
        if(typeof b.revision==='number'&&item.revision&&b.revision!==item.revision)return deny('REVISION_CONFLICT');
        const rawSegs=Array.isArray(b.segments)&&b.segments.length?b.segments:[];
        if(rawSegs.length){
          const segs=rawSegs.map(seg=>{
            const isHome=seg.store_id===activeStore;
            return {
              store_id:seg.store_id,
              store_label:destLabel(seg.store_id),
              role:isHome?'home':'peer',
              start:seg.start,
              end:seg.end,
              minutes:Number(seg.minutes)||0,
              state:isHome?'confirmed':'pending_peer',
              state_label:isHome?'本店已核':'待'+destLabel(seg.store_id)+'核',
              area_code:seg.area_code||null,
              stall_id:seg.stall_id||null,
              meal_line:lineLabel(seg)||item.support_line||item.meal_line,
            };
          });
          const firstPeer=segs.find(s=>s.store_id!==activeStore);
          if(firstPeer){item.peer_store_id=firstPeer.store_id;item.peer_store_label=firstPeer.store_label;}
          item.segments=segs;
          item.mine_minutes=segs.filter(s=>s.store_id===activeStore).reduce((sum,s)=>sum+s.minutes,0);
          item.total_minutes=segs.reduce((sum,s)=>sum+s.minutes,0);
          item.split_mode=!firstPeer?'cross_line':item.mine_minutes>0?'multi_store':'single_store';
          item.status=firstPeer?'pending_peer':'confirmed';
          item.status_text=firstPeer?'待'+item.peer_store_label+'核':'本店跨線已核';
          item.can_return=Boolean(firstPeer);
          item.can_edit=true;
          const linkedDay=item.day_id&&findDay(item.day_id);
          if(linkedDay){
            (linkedDay.time_changes??=[]).push({
              at:stamp(),actor,reason:'修改跨店分時支援',cross_split:true,
              before_text:activeLabel+' '+(item.total_minutes/60).toFixed(1)+'h',
              after_text:segs.map(s=>s.store_label+' '+(s.minutes/60).toFixed(1)+'h').join(' + '),
              before:[],after:[],
            });
            linkedDay.revision++;
          }
        }
        item.revision=(item.revision||1)+1;
        return commitCross({request_id:item.request_id,revision:item.revision,status:item.status,item});
      }
      if(b.op==='create_split'){
        if(b.record){
          list.unshift(b.record);
          return commitCross({item:b.record});
        }
        const day=findDay(b.day_id);
        const emp=day&&member(day.scope.employment_id);
        const rawSegs=Array.isArray(b.segments)?b.segments:[];
        if(!day||!emp||!rawSegs.length)return deny();
        const reqId='SUPPORT-'+targetPeriod+'-'+(list.length+1);
        const segs=rawSegs.map(seg=>{
          const isHome=seg.store_id===activeStore;
          return {
            store_id:seg.store_id,
            store_label:destLabel(seg.store_id),
            role:isHome?'home':'peer',
            start:seg.start,
            end:seg.end,
            minutes:Number(seg.minutes)||0,
            state:isHome?'confirmed':'pending_peer',
            state_label:isHome?'本店已核':'待'+destLabel(seg.store_id)+'核',
            area_code:seg.area_code||null,
            stall_id:seg.stall_id||null,
            meal_line:lineLabel(seg)||emp.meal_line||'特色檔 · 水吧',
          };
        });
        const firstPeer=segs.find(s=>s.store_id!==activeStore);
        const peerId=firstPeer?.store_id||activeStore;
        const peerLbl=firstPeer?.store_label||activeLabel;
        const mineMins=segs.filter(s=>s.store_id===activeStore).reduce((sum,s)=>sum+s.minutes,0);
        const totMins=segs.reduce((sum,s)=>sum+s.minutes,0);
        const punches=day.adopted?.facts?.punches||day.current_source?.facts?.punches||[];
        const onT=punches.find(p=>p.check_type==='OnDuty')?.actual_at?.slice(11,16)||segs[0].start;
        const offT=punches.find(p=>p.check_type==='OffDuty')?.actual_at?.slice(11,16)||segs.at(-1).end;
        const created={
          id:reqId,
          request_id:reqId,
          origin_store_id:activeStore,
          day_id:day.day_id,
          revision:1,
          source_version:day.source_version,
          can_confirm:false,
          can_edit:true,
          can_return:Boolean(firstPeer),
          line_options:demoLines,
          employment_id:emp.employment_id,
          employee_name:emp.display_name,
          employee_no:emp.employee_no||'DEMO',
          meal_line:emp.meal_line||'特色檔',
          employment_kind:emp.employment_type==='Part-time'?'兼職':'全職',
          work_date:day.scope.work_day,
          weekday:wkName(day.scope.work_day),
          raw_punch:onT+' - '+offT,
          raw_sub:firstPeer?'外派分時支援':'本店跨餐線分時',
          direction:'out',
          peer_store_id:peerId,
          peer_store_label:peerLbl,
          editable_total_minutes:totMins,
          total_minutes:totMins,
          mine_minutes:mineMins,
          status:firstPeer?'pending_peer':'confirmed',
          status_text:firstPeer?'待'+peerLbl+'核':'本店跨線已核',
          support_line:segs.at(-1)?.meal_line||emp.meal_line||'特色檔',
          split_mode:!firstPeer?'cross_line':mineMins>0?'multi_store':'single_store',
          segments:segs,
        };
        (day.time_changes??=[]).push({
          at:stamp(),actor,reason:'新增跨店分時支援',cross_split:true,
          before_text:activeLabel+' '+(totMins/60).toFixed(1)+'h',
          after_text:segs.map(s=>s.store_label+' '+(s.minutes/60).toFixed(1)+'h').join(' + '),
          before:[],after:[],
        });
        day.revision++;
        list.unshift(created);
        return commitCross({request_id:reqId,revision:1,status:created.status,item:created});
      }
      return deny();
    }
    const key=b.idempotency_key||('apply:'+b.preview_ref);
    if(receipts[key])return ok(receipts[key]);
    const commit=result=>{receipts[key]=result;persist();return ok(result)};
    if(method==='attendance.office_adjustment'){
      if(!inScope(b)||!office(b)||!member(b.employment_id)||!b.idempotency_key)return deny();
      const delta=event(b.adjustment,b.reason,8,key);
      if(!delta)return deny();
      const history=((state.office??={})[b.employment_id+b.work_day]??=[]);
      if((history.at(-1)?.idempotency_key??null)!==b.expected_version)return deny('REVISION_CONFLICT');
      history.push(delta);return commit({version:key});
    }
    if(method==='attendance.period_preview'){
      if(!manager||!sameScope(b.period)||b.mode!=='monthly'||!b.reason?.trim())return deny();
      const period=b.period.start_on.slice(0,7);
      const employee=read('attendance.workspace',{company,store,period}).employees.find(p=>p.employment_id===b.period.employment_id);
      if(!employee?.submit_ready||employee.source.source_version!==b.period.expected_version)return deny('REVISION_CONFLICT');
      const targets=employee.source.records.filter(d=>d.adopted&&d.review_state==='not_submitted');
      if(!targets.length)return deny('REVISION_CONFLICT');
      const proposed=targets.map(d=>review(d,'submit_days',{day_id:d.day_id,expected_revision:d.revision,adoption_version:d.adopted.version},b.reason));
      if(proposed.some(d=>!d))return deny();
      const receipt_id=crypto.randomUUID(),result={receipt_id,days:proposed.map(d=>({day_id:d.day_id,before:findDay(d.day_id).adopted,after:d.adopted}))};
      previews.set(receipt_id,{method,proposed});return ok(result);
    }
    if(method==='attendance.period_command'){
      const pr=previews.get(b.preview_ref);
      if(pr?.method!=='attendance.period_preview'||pr.proposed.some(d=>findDay(d.day_id)?.revision!==d.revision-1))return deny('REVISION_CONFLICT');
      pr.proposed.forEach(d=>Object.assign(findDay(d.day_id),d));return commit({days:pr.proposed.map(({day_id,revision})=>({day_id,revision}))});
    }
    if(method==='attendance.review_preview'){
      if(!Array.isArray(b.days)||!b.days.length||!b.idempotency_key||new Set(b.days.map(x=>x.day_id)).size!==b.days.length)return deny();
      const proposed=[];
      for(const c of b.days){const d=findDay(c.day_id),next=d&&review(d,b.action,{...c,idempotency_key:b.idempotency_key},c.reason||b.reason);if(!next)return deny();proposed.push(next)}
      const receipt_id=crypto.randomUUID(),result={receipt_id,action:b.action,request:b,days:proposed.map(d=>({day_id:d.day_id,before:findDay(d.day_id).adopted,after:d.adopted}))};
      previews.set(receipt_id,{method,action:b.action,proposed});return ok(result);
    }
    if(method==='attendance.review_command'){
      const pr=previews.get(b.preview_ref);
      if(pr?.method!=='attendance.review_preview'||pr.proposed.some(d=>findDay(d.day_id)?.revision!==d.revision-1))return deny('REVISION_CONFLICT');
      pr.proposed.forEach(d=>Object.assign(findDay(d.day_id),d));return commit({action:pr.action,days:pr.proposed.map(({day_id,revision,adopted})=>({day_id,revision,after:adopted}))});
    }
    if(method==='leave_ledger.settlement_preview'){
      if(!sameScope(b)||!(reviewer&&b.as_manager===false||manager&&b.as_manager===true))return deny();
      const data=settlement(b.period);
      if(!reviewer||!b.employee_review){delete data.review_rows;delete data.review_version}
      return ok(data);
    }
    if(method==='leave_ledger.settlement_command'){
      const c=b.content;
      if(!reviewer||b.company!==company||c?.store!==store||b.action!=='review_employees'||!b.reason?.trim()||!['approved','returned'].includes(c.decision)||!Array.isArray(c.employee_refs))return deny();
      const preview=settlement(c.period);
      if(c.version!==preview.version)return deny('REVISION_CONFLICT');
      const changes=state.reviews[c.period]??={},processed=[],skipped=[];
      for(const id of new Set(c.employee_refs)){
        const row=preview.review_rows.find(r=>r.employee_ref===id);
        if(!row||row.status!=='pending'&&!(row.status==='approved'&&c.decision==='returned')){skipped.push(id);continue}
        changes[id]={decision:c.decision,actor,reason:b.reason,at:stamp()};processed.push(id);
      }
      return commit({processed,skipped});
    }
    if(method==='leave_ledger.command'){
      const c=b.content;
      if(!reviewer||b.company!==company||!['opening','adjust'].includes(b.action)||!c?.rows?.length||!b.reason?.trim())return deny();
      const entries=[];
      for(const r of c.rows){
        if(!member(r.employment_id)||r.store!==store||!['annual_leave','comp_off'].includes(r.leave_type)||!['day','minute','hour'].includes(r.unit)||!Number.isFinite(Number(r.value)))return deny();
        const prior=ledger(r.employment_id).balances.find(e=>e.leave_type===r.leave_type);
        if(entries.some(e=>e.employment===r.employment_id&&e.leave_type===r.leave_type)||b.action==='opening'&&prior||b.action==='adjust'&&(prior?.revision||0)!==b.expected_revision)return deny('REVISION_CONFLICT');
        const unit=prior?.unit??r.unit,quantity=Number(r.value)*(unit==='minute'&&r.unit==='hour'?60:unit==='hour'&&r.unit==='minute'?1/60:1);
        const before=Number(prior?.after||0),after=r.mode==='delta'?before+quantity:quantity;
        entries.push({entry_id:crypto.randomUUID(),employment:r.employment_id,company,store,leave_type:r.leave_type,unit,operation:b.action,before:String(before),after:String(after),
          delta:String(after-before),revision:(prior?.revision||0)+1,effective_on:c.through_on||today,actor,at:stamp(),reason:b.reason,reference:b.source_ref,overdrawn:after<0});
      }
      entries.forEach(e=>(state.history[e.employment]??=[]).unshift(e));return commit({entries});
    }
    if(method==='attendance.export_preview'){
      if(!inScope(b)||b.audience!==(manager?'manager':'hr')||(!manager&&!reviewer)||!['xlsx','csv'].includes(b.format)||!Array.isArray(b.export_types)||!b.export_types.length)return deny();
      const receipt_id=crypto.randomUUID();previews.set(receipt_id,{method,params:b});return ok({receipt_id});
    }
    if(method==='attendance.export_command'){
      const pr=previews.get(b.preview_ref);if(pr?.method!=='attendance.export_preview')return deny();
      const q=pr.params,period=q.start_on.slice(0,7),filename='示例考勤-'+period+'.'+q.format;
      const identity=['員工姓名','工號','公司','門店','餐線','日期'],clock=['讀取上班','讀取下班','採用上班','採用下班'];
      const reports={
        summary:{title:'員工當月考勤總表',headers:[...identity,...clock,'假別','HR 調整','入薪科目','核定工時'],rows:[]},
        changes:{title:'異常修改紀錄',headers:[...identity,'修改類型',...clock,'HR 增減','入薪科目','原因','操作人','修改時間'],rows:[]},
        people:{title:'異常人員紀錄',headers:[...identity,'異常類型','覆核狀態','本月異常項','軟件改時','釘釘改卡','讀取打卡','採用打卡'],rows:[]}
      };
      const category={ordinary:'普通出勤',overtime:'核定加班',unpaid:'無薪缺勤'};
      const times=f=>['OnDuty','OffDuty'].map(k=>f?.punches?.find(x=>x.check_type===k)?.actual_at?.slice(11,16)||'缺卡');
      for(const p of read('attendance.workspace',{company:q.company,store:q.store,period}).employees){
        const records=office(q)?Object.entries(p.source.office_days).map(([work_day,b])=>({...b,scope:{work_day}})):p.source.records;
        for(const d of records){
          const date=d.scope.work_day;
          if(date<q.start_on||date>q.end_on||!(p.employee_no+' '+p.display_name).includes(q.search||''))continue;
          const id=[p.display_name,p.employee_no,q.company,q.store,p.meal_line||'',date],history=d.adjustment_history??[];
          const raw=d.current_source?.facts,f=d.adopted?.facts??raw,clocks=office(q)?['基線','基線','8.0h','1 天']:[...times(raw),...times(f)];
          const diff=history.reduce((total,c)=>total+Number(c.signed_hours),0);
          reports.summary.rows.push([...id,...clocks,f?.selected_leave?.name||'',diff,history.map(c=>category[c.category]).join('、'),Number(d.minutes??f?.actual_minutes??0)/60+diff]);
          if(raw?.issues.length||history.length||d.time_changes?.length)reports.people.rows.push([...id,raw?.issues.length?'打卡異常':'調整',d.review_state==='passed'?'已覆核':'待核',raw?.issues.length||0,d.time_changes?.length||0,0,clocks.slice(0,2).join(' / '),clocks.slice(2).join(' / ')]);
          for(const c of d.time_changes??[])reports.changes.rows.push([...id,'改時',...times({punches:c.before}),...times({punches:c.after}),'','',c.reason,c.actor,c.at]);
          for(const c of history)reports.changes.rows.push([...id,'HR 調整',...clocks,c.signed_hours+'h',category[c.category],c.reason,c.actor,c.at]);
        }
      }
      const selected=Object.keys(reports).filter(k=>q.export_types.includes(k)).map(k=>reports[k]);
      if(!selected.length)return deny();
      if(q.format==='xlsx'){const file=await rosterExport(selected[0].headers,selected[0].rows,selected[0].title,selected);return ok({filename,mime:file.mime,file_base64:file.data})}
      const csv=selected.flatMap(s=>[[s.title],s.headers,...s.rows]).map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
      return ok({filename,mime:'text/csv;charset=utf-8',file_base64:btoa(Array.from(new TextEncoder().encode('\ufeff'+csv),b=>String.fromCharCode(b)).join(''))});
    }
    return deny();
  }
  return {read,write};
}
