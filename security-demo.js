// Volatile examples only. No authentication, external traffic or persistent user input.
export function securityDemo(role,storeCount){
 const manager=role==='store_manager',admin=role==='super_admin'
 const now=()=>Math.floor(Date.now()/1000)
 const notices=[{action:'device_login',at:now()-900,reference:'EV-DEMO00001',platform:'示例手機',browser:'Safari',method:'passkey'},
  {action:'password_changed',at:now()-1800,reference:'EV-DEMO00002',platform:'示例電腦',browser:'Edge'}]
 const keys=[{name:'示例手機',id:'sample-key',source:'synced',created:now()-86400,last_used:now()-900}]
 let devices=[{id:'demo-a',name:'示例手機',browser:'Safari',method:'passkey',idle_seconds:1800,current:true,last_used:now(),created:now()-3600},
  {id:'demo-b',name:'示例電腦',browser:'Edge',method:'password_totp',idle_seconds:1800,current:false,last_used:now()-1200,created:now()-1400}]
 const account={alias:'demo.'+role,tier:role,required:!manager,factor:!manager,remaining:manager?0:8,backup_generated_at:manager?null:now()-86400,keys,notices,upgraded:false}
 const cases=['林俊傑','陳家怡'].map((name,i)=>({name,id:'sample-'+i,receipt:'REC-DEMO0000000'+(i+1),revision:1,alias:'manager0'+(1+i),number:'MK00'+(1+i),pairs:[['示例機構甲','示例一店']],created:now()-60*(1+i),status:'pending',verified:false}))
 const policyHistory=[]
 let settings={editable:admin,revision:1,policy:{manager_enrollment:true,manager_recovery:true,passkey_login:true,multiple_keys:true,device_banner:true,passkey_banner:true}}
 const registry={ready:true,saved:true,requests:0,revision:1,controllers:['示例負責人'],primary:{name:'示例負責人',title:'公司代表',channel:'當面核實'}}
 const event=action=>notices.unshift({at:now(),action,reference:'EV-DEMO'+String(notices.length+1).padStart(5,'0')})
 return (method,b)=>{
  const {action,id}=b
  if(method==='account_protection.centre'){
   if(action==='acknowledge')account.upgraded=true
   if(action==='status'||action==='upgrade_status')return structuredClone({...account,device_count:devices.length,...settings.policy})
   if(action==='enroll')return {token:'demo',seed:'僅供展示',uri:'DEMONSTRATION ONLY'}
   if(action==='confirm'||action==='generate'){
    account.factor=true;account.remaining=8;account.backup_generated_at=now();event('backup_generated')
    return {backup_generated_at:account.backup_generated_at,backup_codes:Array.from({length:8},(_,i)=>'DEMO-ONLY-0'+(1+i))}
   }
   if(action==='disable'&&manager){account.factor=false;account.remaining=0}
   return {status:'verified'}
  }
  if(method==='passkeys.manage'){
   if(action==='create'){
    const item={id:'demo-'+crypto.randomUUID(),name:b.name,source:'device',created:now(),last_used:null}
    keys.push(item);event('passkey_created');return item
   }
   const i=keys.findIndex(k=>k.id===id)
   if(action==='rename'&&i>=0){keys[i].name=b.name;event('passkey_renamed')}
   if(action==='remove'&&i>=0&&(keys.length>1||account.remaining)){keys.splice(i,1);event('passkey_removed')}
   return {status:'verified'}
  }
  if(method==='account_protection.devices'){
   if(action==='logout'){devices=devices.filter(d=>d.current||id!=='others'&&d.id!==id);event('device_logout')}
   return {devices}
  }
  if(method==='account_assistance.desk'&&!manager){
   if(action==='overview')return {
    stores:storeCount(),passkeys:Number(cases.length>0),pending:cases.filter(c=>c.status==='pending').length,
    resets:cases.filter(c=>c.status==='processing'&&c.expires>now()).length
   }
   if(action==='list')return {items:cases}
   if(action==='open')return cases[0]
   const row=cases.find(i=>i.id===id)
   if(!row||row.revision!==b.revision)return
   if(action==='protection')return {factor:!!row.verified,passkey:row===cases[0]}
   row.revision++
   if(action==='verify'){row.status='processing';row.verified=true}
   if(row.verified&&['logout_all','replace_factor'].includes(action))row.intervention={action,at:now()}
   if(action==='reject')row.status='rejected'
   if(action==='revoke')row.expires=null
   if(['issue','reissue'].includes(action)&&row.verified){row.expires=now()+900;return {code:'示例 000000',expires_in:900}}
   return row
  }
  if(method==='security_policy.settings'&&admin){
   if(action==='log')return {records:notices.map((item,i)=>({name:'DEMO-'+i,actor:account.alias,action:item.action,creation:new Date(item.at*1000).toISOString()}))}
   if(action==='policy_log')return {records:structuredClone(policyHistory)}
   if(action==='save'){
    const changes=Object.keys(settings.policy).filter(k=>settings.policy[k]!==b.policy[k]).map(option=>({option,before:settings.policy[option],after:b.policy[option]}))
    policyHistory.unshift({name:'DEMO-'+settings.revision,actor:account.alias,creation:new Date().toISOString(),action:'account_policy_changed',platform:'示例裝置',changes})
    settings={...settings,revision:settings.revision+1,policy:b.policy};event('policy_changed')
   }
   return settings
  }
  if(method==='security_policy.emergency'&&admin){
   if(action==='drill')return {...registry,drill_ok:registry.ready&&registry.saved&&!!keys.length&&account.remaining>2&&account.factor}
   if(action==='kit'){registry.saved=false;return {reference:'DEMO-ONLY'}}
   if(action==='saved')registry.saved=true
   if(action==='contacts'){registry.pending='示例申請';registry.revision++}
   return registry
  }
 }
}
